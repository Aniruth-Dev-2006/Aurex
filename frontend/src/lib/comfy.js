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
      inputs: { text: "text, watermark", clip: ["20", 1] },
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

  // Queue prompt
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

  // Poll history until image is ready
  return new Promise((resolve, reject) => {
    const interval = setInterval(async () => {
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
};
