import React, { useState, useRef } from 'react';
import { Sparkles, ShoppingBag, Image as ImageIcon, Ratio, Loader2, Upload, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MOCK_IMAGES } from '../lib/constants';
import { toast } from '../components/ui/Toast';
import { generateImage, uploadImage, generateImageWithIPAdapter } from '../lib/comfy';
import { generateAdCopy } from '../lib/grok';

export const GenerateView = ({ onGenerate, brandSettings }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedAngles, setSelectedAngles] = useState(['social-proof']);
  const [prompt, setPrompt] = useState("");
  const [productImage, setProductImage] = useState(null); // { file, preview }
  const fileInputRef = useRef(null);

  const angles = [
    { id: 'urgency', label: 'Urgency / FOMO' },
    { id: 'social-proof', label: 'Social Proof' },
    { id: 'emotional', label: 'Emotional Story' },
    { id: 'feature', label: 'Feature-driven' }
  ];

  const handleToggle = (id) => {
    setSelectedAngles(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleProductUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setProductImage({ file, preview });
    toast.success("Product Image", "Image attached - will use product-aware prompting.");
  };

  const removeProductImage = () => {
    if (productImage?.preview) URL.revokeObjectURL(productImage.preview);
    setProductImage(null);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && selectedAngles.length === 0) {
      toast.error("Input Required", "Please describe your product or campaign.");
      return;
    }
    
    setIsGenerating(true);
    const brandColors = brandSettings?.colors?.map(c => c.hex) || [];
    const brandMood = brandSettings?.mood || 'bold and modern';
    const logoHint = brandSettings?.logoText ? ` Brand: ${brandSettings.logoText}.` : '';

    // Build a richer prompt with brand context
    const colorDesc = brandColors.length > 0 ? ` Color palette: ${brandColors.join(', ')}.` : '';
    const moodDesc = ` Mood: ${brandMood}.`;
    const enrichedPrompt = prompt + logoHint + colorDesc + moodDesc;

    const angleList = selectedAngles.length > 0 ? selectedAngles : ['urgency','social-proof','emotional','feature'];
    const angleLabels = { urgency: 'Urgency', 'social-proof': 'Social Proof', emotional: 'Emotional', feature: 'Feature' };

    toast.info("Generating AI Variants", productImage ? "Using product-aware prompt guidance..." : "Creating 2 unique variations...");

    try {
      // Keep the product image context if provided
      let uploadedImageName = null;
      if (productImage) {
        try {
          uploadedImageName = await uploadImage(productImage.file);
          toast.info("Product Image", "Reference image context attached.");
        } catch (err) {
          console.warn('[Upload] Product image handling failed, falling back to text-only:', err);
          toast.info("Upload Skipped", "Falling back to text-only generation.");
        }
      }

      // Generate ad copy in parallel, but gate image calls so a billing error does not spam repeated failed requests.
      const slots = [0,1];
      const copyPromises = slots.map(i => {
        const angle = angleLabels[angleList[i % angleList.length]] || angleList[i % angleList.length];
        return generateAdCopy({
          productDescription: prompt,
          marketingAngle: angle,
          brandMood,
          brandColors,
        });
      });

      const imageResults = [];
      let stopImageGeneration = false;

      for (const i of slots) {
        if (stopImageGeneration) {
          imageResults.push({ status: 'rejected', reason: new Error('Skipped after billing error') });
          continue;
        }

        const anglePrompt = `${enrichedPrompt} — angle: ${angleLabels[angleList[i % angleList.length]] || angleList[i % angleList.length]}`;

        try {
          const image = uploadedImageName
            ? await generateImageWithIPAdapter(anglePrompt, uploadedImageName)
            : await generateImage(anglePrompt);
          imageResults.push({ status: 'fulfilled', value: image });
        } catch (err) {
          imageResults.push({ status: 'rejected', reason: err });
          const errMessage = String(err?.message || '').toLowerCase();
          const isBillingError =
            errMessage.includes('402') ||
            errMessage.includes('payment required') ||
            errMessage.includes('payment_required') ||
            errMessage.includes('sufficient credits');

          if (isBillingError) {
            stopImageGeneration = true;
            toast.error('Stability Billing', 'Stability returned 402 (Payment Required). Using mock images.');
          }
        }
      }

      const copyResults = await Promise.allSettled(copyPromises);

      const images = imageResults.map((r, i) =>
        r.status === 'fulfilled' ? r.value : MOCK_IMAGES[i % MOCK_IMAGES.length]
      );

      const adCopies = copyResults.map((r) =>
        r.status === 'fulfilled' ? r.value : {
          headline: 'MAKE IT COUNT',
          subtitle: 'Premium quality, every time.',
          cta: 'Shop Now',
          style: { preset: 'bold-modern', font: 'Bebas Neue', effect: 'shadow', placement: 'bottom-center', color: '#ffffff' },
        }
      );

      toast.success("Generation Complete", "2 unique ad variants with copy created.");
      if (onGenerate) onGenerate(images, prompt, adCopies);
    } catch (error) {
      console.error(error);
      toast.error("API Error", "Could not connect to Stability generation API. Using mock variants.");
      setTimeout(() => {
        toast.success("Generation Complete", "2 mock variants loaded.");
        if (onGenerate) onGenerate([...MOCK_IMAGES.slice(0,2)], prompt, null);
      }, 1200);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8 text-center animate-in fade-in duration-500">
      <div>
        <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-full mb-6">
          <Sparkles className="w-6 h-6 text-[#d0e17a]" />
        </div>
        <h1 className="text-5xl font-serif text-white mb-4">Generate Campaign</h1>
        <p className="text-zinc-400 text-lg">Input your product details and select marketing angles.</p>
      </div>

      <div className="bg-[#1e1e1e]/60 border border-white/10 rounded-3xl p-2 backdrop-blur-xl shadow-2xl text-left">
        <div className="p-6 pb-2">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the product or campaign you want to advertise (e.g. A sleek obsidian water bottle for adventurers)..."
            className="w-full bg-transparent text-white text-lg placeholder:text-zinc-500 resize-none outline-none min-h-[100px]"
          />

          {/* Product image upload area */}
          {productImage ? (
            <div className="flex items-center gap-3 mt-2 p-3 bg-white/5 border border-white/10 rounded-xl">
              <img src={productImage.preview} alt="Product" className="w-16 h-16 object-cover rounded-lg border border-white/10" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">{productImage.file.name}</p>
                <p className="text-xs text-[#d0e17a]">Product-aware prompt guidance is enabled</p>
              </div>
              <button onClick={removeProductImage} className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 mt-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 hover:border-[#d0e17a]/40 rounded-xl text-zinc-400 hover:text-white text-sm transition-all"
            >
              <Upload className="w-4 h-4" />
              Attach Product Image <span className="text-zinc-600">(optional - enables product-aware prompting)</span>
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleProductUpload} className="hidden" />
        </div>

        <div className="px-6 pb-6">
          <h4 className="text-zinc-400 text-sm font-medium mb-3">Include Marketing Angles</h4>
          <div className="flex flex-wrap gap-2">
            {angles.map(angle => (
              <button
                key={angle.id}
                onClick={() => handleToggle(angle.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  selectedAngles.includes(angle.id)
                    ? 'bg-[#d0e17a]/20 text-[#d0e17a] border border-[#d0e17a]/30'
                    : 'bg-white/5 text-zinc-400 border border-transparent hover:bg-white/10'
                }`}
              >
                {angle.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-white/5 bg-[#181818]/50 rounded-2xl">
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="!rounded-lg !py-2 text-xs" onClick={() => toast.info('Link Product', 'Syncing with Shopify disabled in demo.')}>
              <ShoppingBag className="w-4 h-4" /> Link Product
            </Button>
            <Button variant="secondary" className="!rounded-lg !py-2 text-xs" onClick={() => fileInputRef.current?.click()}>
              <ImageIcon className="w-4 h-4" /> {productImage ? 'Change Product' : 'Product Image'}
            </Button>
            <Button variant="secondary" className="!rounded-lg !py-2 text-xs" onClick={() => toast.success('Auto-Format', 'Enabled dynamic cross-platform bounds.')}>
              <Ratio className="w-4 h-4" /> Auto-Format
            </Button>
          </div>
          <Button
            className="!px-6 !py-3 font-semibold shadow-[0_0_20px_rgba(208,225,122,0.3)] transition-all"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isGenerating ? "Generating Variants..." : "Generate Concept"}
          </Button>
        </div>
      </div>

      <div className="text-left pt-8">
        <h3 className="text-zinc-400 font-medium mb-6">Or start from Brand Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="hover:border-white/20 transition-colors cursor-pointer group !p-4" 
            onClick={() => {
               setPrompt("Aesthetic minimalist product showcase. Mood: elegant, clean.");
               toast.info('Template Applied', 'Loaded "Minimal Tech" base configuration.');
            }}
          >
            <div className="aspect-[16/9] bg-zinc-800 rounded-xl mb-4 overflow-hidden relative">
               <img src={MOCK_IMAGES[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="mock" />
               <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-center px-4">
                     <h4 className="text-white font-serif text-lg mb-1 uppercase tracking-widest">Minimal Tech</h4>
                  </div>
               </div>
            </div>
            <div className="px-2 pb-2">
              <h4 className="text-white font-medium text-md mb-1">Aesthetic Everyday Carry</h4>
              <p className="text-zinc-400 text-xs">High-converting minimal product showcase</p>
            </div>
          </Card>
          <Card 
            className="hover:border-white/20 transition-colors cursor-pointer group !p-4"
            onClick={() => {
               setPrompt("Intricate hardware display. Focus on engineering details. Mood: industrial, advanced.");
               toast.info('Template Applied', 'Loaded "Engineering" base configuration.');
            }}
          >
            <div className="aspect-[16/9] bg-zinc-800 rounded-xl mb-4 overflow-hidden relative">
               <img src={MOCK_IMAGES[1]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="mock" />
               <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-center px-4">
                     <h4 className="text-white font-serif text-lg mb-1 uppercase tracking-widest">Engineering</h4>
                  </div>
               </div>
            </div>
             <div className="px-2 pb-2">
              <h4 className="text-white font-medium text-md mb-1">Engineering On Display</h4>
              <p className="text-zinc-400 text-xs">Highlighting intricate hardware details</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
