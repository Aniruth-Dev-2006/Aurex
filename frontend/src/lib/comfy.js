const API = "/comfy"; // Vite proxy forwards this to the ComfyUI ngrok URL (see vite.config.js / server/.env)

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
 * IP-Adapter generation using the Aurex.json workflow.
 * Injects the uploaded product image into LoadImage node "28" and
 * the text prompt into CLIPTextEncode node "6".
 * Mirrors the exact node graph saved in Aurex.json.
 */
export const generateImageWithIPAdapter = async (promptText, productImageName) => {
  // Deep-clone the Aurex.json workflow so each call is independent
  const workflow = {
    "5": {
      inputs: { width: 768, height: 768, batch_size: 1 },
      class_type: "EmptyLatentImage",
    },
    "6": {
      // Inject the user prompt here
      inputs: {
        text: `${promptText}\nProduct advertisement, professional photography, studio lighting, ultra realistic, 4k`,
        clip: ["20", 1],
      },
      class_type: "CLIPTextEncode",
    },
    "7": {
      inputs: {
        text: "No two human, text, watermark, blurry, low quality, distorted, deformed, ugly, amateur",
        clip: ["20", 1],
      },
      class_type: "CLIPTextEncode",
    },
    "8": {
      inputs: { samples: ["13", 0], vae: ["20", 2] },
      class_type: "VAEDecode",
    },
    "13": {
      inputs: {
        add_noise: true,
        noise_seed: Math.floor(Math.random() * 1000000000),
        cfg: 1.5,
        model: ["32", 0],       // IP-Adapter conditioned model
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
      inputs: { ckpt_name: "sd_xl_turbo_1.0_fp16.safetensors" },
      class_type: "CheckpointLoaderSimple",
    },
    "22": {
      inputs: { steps: 10, denoise: 0.5, model: ["20", 0] },
      class_type: "SDTurboScheduler",
    },
    "25": {
      inputs: { images: ["8", 0] },
      class_type: "PreviewImage",
    },
    // LoadImage node — receives the uploaded product reference image
    "28": {
      inputs: { image: productImageName },
      class_type: "LoadImage",
    },
    "30": {
      inputs: { ipadapter_file: "ip-adapter-plus_sdxl_vit-h.safetensors" },
      class_type: "IPAdapterModelLoader",
    },
    "32": {
      inputs: {
        weight: 0.55,
        weight_type: "linear",
        combine_embeds: "concat",
        start_at: 0,
        end_at: 1,
        embeds_scaling: "V only",
        model: ["20", 0],
        ipadapter: ["30", 0],
        image: ["28", 0],       // <-- product image flows in here
        clip_vision: ["33", 0],
      },
      class_type: "IPAdapterAdvanced",
    },
    "33": {
      inputs: { clip_name: "model.safetensors" },
      class_type: "CLIPVisionLoader",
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
