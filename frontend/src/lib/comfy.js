const API = "/comfy"; // Vite proxy forwards this to localhost:8000

// Auto-detect whatever checkpoint model the user has installed
async function getCheckpointName() {
  const res = await fetch(`${API}/object_info/CheckpointLoaderSimple`);
  const data = await res.json();
  const models = data?.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0];
  if (!models || models.length === 0) {
    throw new Error("No checkpoint models found in ComfyUI.");
  }
  return models[0];
}

// Try to find a specific checkpoint by partial name match
async function findCheckpoint(partialName) {
  const res = await fetch(`${API}/object_info/CheckpointLoaderSimple`);
  const data = await res.json();
  const models = data?.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0] || [];
  return models.find(m => m.toLowerCase().includes(partialName.toLowerCase())) || null;
}

// Check if IPAdapterApply node type is available (custom nodes installed)
async function hasIPAdapter() {
  try {
    const res = await fetch(`${API}/object_info/IPAdapterApply`);
    if (!res.ok) {
      // Try the plus variant
      const res2 = await fetch(`${API}/object_info/IPAdapterAdvanced`);
      return res2.ok;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Upload an image file to ComfyUI's input directory.
 * Returns the server-side filename to reference in workflows.
 */
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("overwrite", "true");

  const res = await fetch(`${API}/upload/image`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error("Failed to upload image to ComfyUI");
  const data = await res.json();
  return data.name; // the filename on server, e.g. "product.png"
};

/**
 * Text-to-image via SDXL Turbo (fast, 1-step, no product reference)
 */
export const generateImage = async (promptText) => {
  const ckptName = await getCheckpointName();

  const workflow = {
    "5": {
      inputs: { width: 512, height: 512, batch_size: 1 },
      class_type: "EmptyLatentImage",
    },
    "6": {
      inputs: { text: `${promptText}\nUltra realistic, 4k`, clip: ["20", 1] },
      class_type: "CLIPTextEncode",
    },
    "7": {
      inputs: { text: "text, watermark, blurry, low quality", clip: ["20", 1] },
      class_type: "CLIPTextEncode",
    },
    "8": {
      inputs: { samples: ["13", 0], vae: ["20", 2] },
      class_type: "VAEDecode",
    },
    "13": {
      inputs: {
        add_noise: true,
        noise_seed: Math.floor(Math.random() * 1000000),
        cfg: 1,
        model: ["20", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        sampler: ["14", 0],
        sigmas: ["22", 0],
        latent_image: ["5", 0],
      },
      class_type: "SamplerCustom",
    },
    "14": {
      inputs: { sampler_name: "euler_ancestral" },
      class_type: "KSamplerSelect",
    },
    "20": {
      inputs: { ckpt_name: ckptName },
      class_type: "CheckpointLoaderSimple",
    },
    "22": {
      inputs: { steps: 1, denoise: 1, model: ["20", 0] },
      class_type: "SDTurboScheduler",
    },
    "25": {
      inputs: { filename_prefix: "Aurex", images: ["8", 0] },
      class_type: "SaveImage",
    },
  };

  return queueAndPoll(workflow);
};

/**
 * IP-Adapter + Full SDXL — product-aware generation.
 * Uses a reference product image to condition the output so the product
 * appearance is preserved in the generated ad scene.
 *
 * Requires: SDXL 1.0 base checkpoint, IP-Adapter Plus SDXL, CLIP ViT-H
 * ComfyUI custom nodes: ComfyUI_IPAdapter_plus
 */
export const generateImageWithIPAdapter = async (promptText, productImageName) => {
  // Try to find full SDXL checkpoint (not turbo)
  let ckptName = await findCheckpoint("sd_xl_base");
  if (!ckptName) ckptName = await findCheckpoint("sdxl");
  if (!ckptName) {
    // Fallback: use whatever is available (might be turbo)
    ckptName = await getCheckpointName();
  }

  // Check if IP-Adapter nodes are available
  const ipAdapterAvailable = await hasIPAdapter();

  if (!ipAdapterAvailable) {
    console.warn("[ComfyUI] IP-Adapter nodes not found. Falling back to text-only generation.");
    return generateImage(promptText);
  }

  const workflow = {
    // Load SDXL checkpoint
    "1": {
      inputs: { ckpt_name: ckptName },
      class_type: "CheckpointLoaderSimple",
    },
    // Load CLIP Vision model for IP-Adapter
    "2": {
      inputs: { clip_name: "CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors" },
      class_type: "CLIPVisionLoader",
    },
    // Load the product reference image
    "3": {
      inputs: { image: productImageName, upload: "image" },
      class_type: "LoadImage",
    },
    // Load IP-Adapter model
    "4": {
      inputs: { ipadapter_file: "ip-adapter-plus_sdxl_vit-h.safetensors" },
      class_type: "IPAdapterModelLoader",
    },
    // Apply IP-Adapter conditioning
    "5": {
      inputs: {
        weight: 0.8,
        weight_type: "linear",
        combine_embeds: "concat",
        start_at: 0.0,
        end_at: 0.9,
        embeds_scaling: "V only",
        model: ["1", 0],
        ipadapter: ["4", 0],
        image: ["3", 0],
        clip_vision: ["2", 0],
      },
      class_type: "IPAdapterAdvanced",
    },
    // Positive prompt
    "6": {
      inputs: {
        text: `${promptText}\nProduct advertisement, professional photography, studio lighting, ultra realistic, 4k`,
        clip: ["1", 1],
      },
      class_type: "CLIPTextEncode",
    },
    // Negative prompt
    "7": {
      inputs: {
        text: "text, watermark, blurry, low quality, distorted, deformed, ugly, amateur",
        clip: ["1", 1],
      },
      class_type: "CLIPTextEncode",
    },
    // Empty latent — 768x768 for better quality within 8GB VRAM
    "8": {
      inputs: { width: 768, height: 768, batch_size: 1 },
      class_type: "EmptyLatentImage",
    },
    // KSampler — full SDXL needs multi-step
    "9": {
      inputs: {
        seed: Math.floor(Math.random() * 1000000),
        steps: 20,
        cfg: 7,
        sampler_name: "euler_ancestral",
        scheduler: "normal",
        denoise: 1,
        model: ["5", 0],     // IP-Adapter conditioned model
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["8", 0],
      },
      class_type: "KSampler",
    },
    // VAE Decode
    "10": {
      inputs: { samples: ["9", 0], vae: ["1", 2] },
      class_type: "VAEDecode",
    },
    // Save
    "11": {
      inputs: { filename_prefix: "Aurex_IP", images: ["10", 0] },
      class_type: "SaveImage",
    },
  };

  return queueAndPoll(workflow);
};

/**
 * Queue a ComfyUI workflow and poll until the output image is ready.
 */
async function queueAndPoll(workflow) {
  const promptRes = await fetch(`${API}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow }),
  });

  if (!promptRes.ok) {
    const err = await promptRes.json();
    throw new Error(err?.error?.message || "Failed to queue prompt");
  }

  const { prompt_id } = await promptRes.json();

  return new Promise((resolve, reject) => {
    let elapsed = 0;
    const maxWait = 120000; // 2 min timeout for IP-Adapter
    const interval = setInterval(async () => {
      elapsed += 1000;
      if (elapsed > maxWait) {
        clearInterval(interval);
        reject(new Error("Generation timed out after 2 minutes"));
        return;
      }
      try {
        const historyRes = await fetch(`${API}/history/${prompt_id}`);
        const historyData = await historyRes.json();

        if (historyData[prompt_id]) {
          clearInterval(interval);
          const outputs = historyData[prompt_id].outputs;
          for (const nodeId in outputs) {
            const nodeOutput = outputs[nodeId];
            if (nodeOutput.images && nodeOutput.images.length > 0) {
              const img = nodeOutput.images[0];
              resolve(`${API}/view?filename=${encodeURIComponent(img.filename)}&type=${img.type}&subfolder=${encodeURIComponent(img.subfolder)}`);
              return;
            }
          }
          reject(new Error("No image in output"));
        }
      } catch (err) {
        clearInterval(interval);
        reject(err);
      }
    }, 1000);
  });
}
