import type { AIModel } from '../types';

export type TestProviderId =
  | 'openrouter'
  | 'huggingface'
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'xai'
  | 'perplexity'
  | 'cohere'
  | 'qwen'
  | 'moonshot'
  | 'zhipu'
  | 'nvidia';

export interface ProviderOption {
  id: TestProviderId;
  label: string;
  envVar: string;
  endpointUrl: string;
  defaultModelId: string;
  keyHint: string;
  docsUrl: string;
  isAnthropic?: boolean;
}

export interface CodeBlock {
  title: string;
  subtitle: string;
  language: 'python' | 'bash' | 'json';
  code: string;
}

export interface FineTuningGuide {
  supported: boolean;
  mode: 'qlora' | 'diffusers-lora' | 'cv-transfer' | 'api' | 'unsupported';
  methodLabel: string;
  vramEstimate: string;
  summary: string;
  blocks: CodeBlock[];
}

const PROVIDER_META: Record<
  TestProviderId,
  Omit<ProviderOption, 'defaultModelId'>
> = {
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (Multi-modèles)',
    envVar: 'OPENROUTER_API_KEY',
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    keyHint: 'sk-or-v1-...',
    docsUrl: 'https://openrouter.ai/keys',
  },
  huggingface: {
    id: 'huggingface',
    label: 'Hugging Face Router',
    envVar: 'HF_TOKEN',
    endpointUrl: 'https://router.huggingface.co/v1/chat/completions',
    keyHint: 'hf_...',
    docsUrl: 'https://huggingface.co/settings/tokens',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI API',
    envVar: 'OPENAI_API_KEY',
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    keyHint: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic API',
    envVar: 'ANTHROPIC_API_KEY',
    endpointUrl: 'https://api.anthropic.com/v1/messages',
    keyHint: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
    isAnthropic: true,
  },
  google: {
    id: 'google',
    label: 'Google Gemini API',
    envVar: 'GEMINI_API_KEY',
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    keyHint: 'AIza...',
    docsUrl: 'https://aistudio.google.com/apikey',
  },
  mistral: {
    id: 'mistral',
    label: 'Mistral La Plateforme',
    envVar: 'MISTRAL_API_KEY',
    endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
    keyHint: 'Clé API Mistral',
    docsUrl: 'https://console.mistral.ai/api-keys',
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek API',
    envVar: 'DEEPSEEK_API_KEY',
    endpointUrl: 'https://api.deepseek.com/chat/completions',
    keyHint: 'sk-...',
    docsUrl: 'https://platform.deepseek.com/api_keys',
  },
  xai: {
    id: 'xai',
    label: 'xAI API',
    envVar: 'XAI_API_KEY',
    endpointUrl: 'https://api.x.ai/v1/chat/completions',
    keyHint: 'xai-...',
    docsUrl: 'https://console.x.ai/',
  },
  perplexity: {
    id: 'perplexity',
    label: 'Perplexity Sonar API',
    envVar: 'PERPLEXITY_API_KEY',
    endpointUrl: 'https://api.perplexity.ai/chat/completions',
    keyHint: 'pplx-...',
    docsUrl: 'https://www.perplexity.ai/settings/api',
  },
  cohere: {
    id: 'cohere',
    label: 'Cohere API',
    envVar: 'COHERE_API_KEY',
    endpointUrl: 'https://api.cohere.com/compatibility/v1/chat/completions',
    keyHint: 'Clé API Cohere',
    docsUrl: 'https://dashboard.cohere.com/api-keys',
  },
  qwen: {
    id: 'qwen',
    label: 'Alibaba Model Studio (Qwen)',
    envVar: 'DASHSCOPE_API_KEY',
    endpointUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    keyHint: 'sk-...',
    docsUrl: 'https://modelstudio.console.alibabacloud.com/',
  },
  moonshot: {
    id: 'moonshot',
    label: 'Moonshot Kimi API',
    envVar: 'MOONSHOT_API_KEY',
    endpointUrl: 'https://api.moonshot.ai/v1/chat/completions',
    keyHint: 'sk-...',
    docsUrl: 'https://platform.moonshot.ai/console/api-keys',
  },
  zhipu: {
    id: 'zhipu',
    label: 'Z.AI / Zhipu API',
    envVar: 'ZAI_API_KEY',
    endpointUrl: 'https://api.z.ai/api/paas/v4/chat/completions',
    keyHint: 'Clé API Z.AI',
    docsUrl: 'https://open.bigmodel.cn/',
  },
  nvidia: {
    id: 'nvidia',
    label: 'NVIDIA NIM API',
    envVar: 'NVIDIA_API_KEY',
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    keyHint: 'nvapi-...',
    docsUrl: 'https://build.nvidia.com/',
  },
};

const LAB_TO_NATIVE_PROVIDER: Partial<Record<string, TestProviderId>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google',
  mistral: 'mistral',
  deepseek: 'deepseek',
  xai: 'xai',
  perplexity: 'perplexity',
  cohere: 'cohere',
  qwen: 'qwen',
  moonshot: 'moonshot',
  zhipu: 'zhipu',
  nvidia: 'nvidia',
};

const OPENROUTER_PREFIX: Record<string, string> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google',
  meta: 'meta-llama',
  xai: 'x-ai',
  qwen: 'qwen',
  mistral: 'mistralai',
  deepseek: 'deepseek',
  cohere: 'cohere',
  perplexity: 'perplexity',
  moonshot: 'moonshotai',
  zhipu: 'z-ai',
  microsoft: 'microsoft',
  nvidia: 'nvidia',
  amazon: 'amazon',
  minimax: 'minimax',
  bytedance: 'bytedance',
  baidu: 'baidu',
  ai21: 'ai21',
  '01ai': '01-ai',
  ibm: 'ibm-granite',
};

export function isTextChatTestable(model: AIModel): boolean {
  return (
    model.category === 'LLM' ||
    model.category === 'Raisonnement' ||
    model.category === 'Omnicanal' ||
    model.category === 'Code' ||
    model.category === 'RAG' ||
    model.category === 'Edge'
  );
}

function getHfRepoId(model: AIModel): string {
  if (model.huggingFaceUrl) {
    try {
      const parts = new URL(model.huggingFaceUrl).pathname.split('/').filter(Boolean);
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    } catch {
      // fallback
    }
  }
  return model.apiId;
}

function getOpenRouterModelId(model: AIModel): string {
  if (model.apiId.includes('/')) {
    return model.apiId.toLowerCase();
  }
  const prefix = OPENROUTER_PREFIX[model.labId] ?? model.labId;
  return `${prefix}/${model.apiId}`;
}

export function getProviderOptionsForModel(model: AIModel): ProviderOption[] {
  const options: ProviderOption[] = [];
  const nativeId = LAB_TO_NATIVE_PROVIDER[model.labId];

  // Pour les modèles open weights texte, Hugging Face Router en tête
  if (model.openWeights) {
    const repoId = getHfRepoId(model);
    options.push({
      ...PROVIDER_META.huggingface,
      defaultModelId: repoId,
    });
  }

  // Fournisseur natif direct s'il existe
  if (nativeId) {
    const nativeModelId =
      nativeId === 'mistral' && model.apiId.includes('/')
        ? model.id
        : model.apiId;
    options.push({
      ...PROVIDER_META[nativeId],
      defaultModelId: nativeModelId,
    });
  }

  // OpenRouter disponible en agrégateur multi-modèles
  options.push({
    ...PROVIDER_META.openrouter,
    defaultModelId: getOpenRouterModelId(model),
  });

  return options;
}

export function getSamplePromptsForModel(model: AIModel): string[] {
  switch (model.category) {
    case 'Code':
      return [
        'Écris une fonction TypeScript qui déduplique un tableau d’objets par clé avec complexité O(n).',
        'Explique la différence entre debounce et throttle avec un exemple court.',
      ];
    case 'Raisonnement':
      return [
        'Un escargot monte un mur de 10 m : +3 m le jour, -2 m la nuit. En combien de jours atteint-il le sommet ?',
        'Compare les architectures MoE et Dense en 4 points techniques synthétiques.',
      ];
    case 'RAG':
      return [
        'Quelles sont les dernières évolutions majeures autour du protocole MCP (Model Context Protocol) ?',
        'Résume les bonnes pratiques d’une architecture RAG fiable en production.',
      ];
    default:
      return [
        'Explique en 3 phrases simples la différence entre un modèle Open Weights et un modèle 100 % local.',
        'Propose un plan structuré en 4 points pour évaluer un modèle IA en entreprise.',
      ];
  }
}

function escapeSingleQuotes(str: string): string {
  return str.replace(/'/g, `'\\''`);
}

export function buildCurlCommand(
  provider: ProviderOption,
  modelId: string,
  prompt: string,
): string {
  const cleanPrompt = prompt.trim() || 'Bonjour ! Présente-toi en deux phrases.';

  if (provider.isAnthropic) {
    const payload = JSON.stringify(
      {
        model: modelId,
        max_tokens: 512,
        messages: [{ role: 'user', content: cleanPrompt }],
      },
      null,
      2,
    );
    return [
      `curl -X POST ${provider.endpointUrl} \\`,
      `  -H "x-api-key: $${provider.envVar}" \\`,
      `  -H "anthropic-version: 2023-06-01" \\`,
      `  -H "content-type: application/json" \\`,
      `  -d '${escapeSingleQuotes(payload)}'`,
    ].join('\n');
  }

  const payload = JSON.stringify(
    {
      model: modelId,
      max_tokens: 512,
      messages: [{ role: 'user', content: cleanPrompt }],
    },
    null,
    2,
  );

  return [
    `curl -X POST ${provider.endpointUrl} \\`,
    `  -H "Authorization: Bearer $${provider.envVar}" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '${escapeSingleQuotes(payload)}'`,
  ].join('\n');
}

export function estimateInferenceVram(parametersB?: number): string {
  if (!parametersB) return 'Inférence cloud (API)';
  const fp16 = Math.max(1, Math.round(parametersB * 2.1));
  const int4 = Math.max(1, Math.round(parametersB * 0.65));
  if (parametersB <= 10) {
    return `~${int4} Go (4-bit) · ~${fp16} Go (BF16) — Mac / GPU grand public`;
  }
  if (parametersB <= 35) {
    return `~${int4} Go (4-bit) · ~${fp16} Go (BF16) — 1× GPU 24–80 Go`;
  }
  if (parametersB <= 125) {
    return `~${int4} Go (4-bit) · ~${fp16} Go (BF16) — 1 à 4× GPU 80 Go`;
  }
  return `~${int4} Go (4-bit) · ~${fp16} Go (BF16) — Cluster multi-GPU H100/B200`;
}

const OLLAMA_OFFICIAL_TAGS: Record<string, string> = {
  'gpt-oss-120b': 'gpt-oss:120b',
  'gpt-oss-20b': 'gpt-oss:20b',
  'gemma-4': 'gemma4:31b',
  'gemma-3-27b': 'gemma3:27b',
  'gemma-2-27b': 'gemma2:27b',
  'llama-4-maverick': 'llama4:maverick',
  'llama-4-scout': 'llama4:scout',
  'llama-3-3-70b': 'llama3.3:70b',
  'llama-3-2-90b-vision': 'llama3.2-vision:90b',
  'llama-3-2-11b-vision': 'llama3.2-vision:11b',
  'llama-3-2-3b': 'llama3.2:3b',
  'llama-3-1-405b': 'llama3.1:405b',
  'llama-3-1-8b': 'llama3.1:8b',
  'llama-3-70b': 'llama3:70b',
  'code-llama-70b': 'codellama:70b',
  'llama-2-70b': 'llama2:70b',
  'qwen-3-5-397b': 'qwen3.5:397b',
  'qwen-3-235b-a22b': 'qwen3:235b',
  'qwen-3-30b-a3b': 'qwen3:30b',
  'qwen-2-5-72b': 'qwen2.5:72b',
  'qwen-2-5-coder-32b': 'qwen2.5-coder:32b',
  'qwq-32b': 'qwq:32b',
  'mistral-small-3-1': 'mistral-small3.1:24b',
  'ministral-3-14b': 'ministral-3:14b',
  'mistral-large-3': 'mistral-large-3',
  'magistral-small': 'magistral:24b',
  'devstral-small': 'devstral:24b',
  'mixtral-8x22b': 'mixtral:8x22b',
  'mixtral-8x7b': 'mixtral:8x7b',
  'mistral-7b': 'mistral:7b',
  'deepseek-v3-1': 'deepseek-v3.1',
  'deepseek-v3': 'deepseek-v3',
  'deepseek-r1-0528': 'deepseek-r1:671b',
  'deepseek-r1': 'deepseek-r1:671b',
  'deepseek-coder-v2': 'deepseek-coder-v2',
  'phi-4': 'phi4:14b',
  'phi-4-mini': 'phi4-mini',
  'phi-3-5-mini': 'phi3.5',
  'granite-3-3-8b': 'granite3.3:8b',
  'granite-3-3-2b': 'granite3.3:2b',
  'granite-3-0-8b': 'granite3-dense:8b',
  'command-a': 'command-a',
  'command-r-plus': 'command-r-plus',
  'aya-expanse-32b': 'aya-expanse:32b',
  'kimi-k2': 'kimi-k2',
  'glm-4-7': 'glm-4.7',
  'glm-4-9b': 'glm4:9b',
  'yi-1-5-34b': 'yi:34b',
  'yi-34b': 'yi:34b',
};

function getOllamaCommand(model: AIModel, repoId: string): { subtitle: string; code: string } {
  const officialTag = OLLAMA_OFFICIAL_TAGS[model.id];
  if (officialTag) {
    return {
      subtitle: 'Installer Ollama (ollama.com) · Exécution interactive dans le terminal',
      code: `ollama run ${officialTag}`,
    };
  }
  return {
    subtitle: 'Installer Ollama (ollama.com) · Chargement direct depuis Hugging Face (GGUF)',
    code: `ollama run hf.co/${repoId}`,
  };
}

export function getOllamaModelUrl(model: AIModel): string | null {
  if (!model.openWeights || !isTextChatTestable(model)) {
    return null;
  }
  const officialTag = OLLAMA_OFFICIAL_TAGS[model.id];
  if (officialTag) {
    const baseName = officialTag.split(':')[0];
    return `https://ollama.com/library/${baseName}`;
  }
  return `https://ollama.com/search?q=${encodeURIComponent(model.name)}`;
}

export function getImportSnippets(model: AIModel): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  const repoId = getHfRepoId(model);

  if (model.openWeights) {
    if (model.category === 'Image Génération') {
      blocks.push({
        title: 'Python · Diffusers (Hugging Face)',
        subtitle: 'pip install diffusers transformers accelerate torch',
        language: 'python',
        code: [
          'import torch',
          'from diffusers import DiffusionPipeline',
          '',
          `pipe = DiffusionPipeline.from_pretrained("${repoId}", torch_dtype=torch.bfloat16)`,
          'pipe.to("cuda")',
          'image = pipe("Un bureau minimaliste suisse baigné de lumière naturelle").images[0]',
          'image.save("output.png")',
        ].join('\n'),
      });
    } else if (model.category === 'CV') {
      if (model.labId === 'ultralytics') {
        const ptFile =
          model.id === 'yolo26'
            ? 'yolo26n.pt'
            : model.id === 'yolo11'
              ? 'yolo11n.pt'
              : 'yolov8n.pt';
        blocks.push({
          title: 'Python · Ultralytics YOLO',
          subtitle: 'pip install ultralytics  ·  Détection temps réel CPU / GPU',
          language: 'python',
          code: [
            'from ultralytics import YOLO',
            '',
            `model = YOLO("${ptFile}")`,
            'results = model("photo.jpg")',
            'results[0].show()',
          ].join('\n'),
        });
        blocks.push({
          title: 'Terminal · CLI Ultralytics',
          subtitle: 'Détection immédiate sur image, vidéo ou webcam',
          language: 'bash',
          code: `yolo detect predict model=${ptFile} source="photo.jpg"`,
        });
      } else if (model.id.startsWith('tf-')) {
        const kerasClass =
          model.id === 'tf-efficientnet-b7' ? 'EfficientNetB7' : 'MobileNetV2';
        blocks.push({
          title: `Python · TensorFlow / Keras (${kerasClass})`,
          subtitle: 'pip install tensorflow  ·  Poids ImageNet intégrés',
          language: 'python',
          code: [
            'import tensorflow as tf',
            '',
            `model = tf.keras.applications.${kerasClass}(weights="imagenet")`,
            'img = tf.keras.utils.load_img("photo.jpg", target_size=(224, 224))',
            'x = tf.keras.utils.img_to_array(img)[None, ...]',
            'preds = model.predict(x)',
          ].join('\n'),
        });
        blocks.push({
          title: 'Python · Transformers (Hugging Face)',
          subtitle: 'pip install transformers torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `clf = pipeline("image-classification", model="${repoId}")`,
            'print(clf("photo.jpg")[:3])',
          ].join('\n'),
        });
      } else if (model.id === 'sam-2-1') {
        blocks.push({
          title: 'Python · SAM 2.1 Segmentation (Hugging Face)',
          subtitle: 'pip install transformers torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `generator = pipeline("mask-generation", model="${repoId}", device=0)`,
            'outputs = generator("photo.jpg", points_per_batch=64)',
            'print(f"{len(outputs[\'masks\'])} masques détectés")',
          ].join('\n'),
        });
      } else if (model.id === 'owlv2-large') {
        blocks.push({
          title: 'Python · Détection Zero-Shot OWLv2 (Hugging Face)',
          subtitle: 'pip install transformers torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `detector = pipeline("zero-shot-object-detection", model="${repoId}")`,
            'results = detector("photo.jpg", candidate_labels=["casque", "gilet", "personne"])',
            'print(results)',
          ].join('\n'),
        });
      } else if (model.id === 'rtdetr-v2') {
        blocks.push({
          title: 'Python · Détection RT-DETR v2 (Hugging Face)',
          subtitle: 'pip install transformers torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `detector = pipeline("object-detection", model="${repoId}")`,
            'results = detector("photo.jpg", threshold=0.5)',
            'print(results)',
          ].join('\n'),
        });
      } else if (model.id === 'dinov2-giant' || model.id === 'siglip-2') {
        const task =
          model.id === 'siglip-2'
            ? 'zero-shot-image-classification'
            : 'image-feature-extraction';
        const call =
          model.id === 'siglip-2'
            ? 'print(pipe("photo.jpg", candidate_labels=["voiture", "vélo", "piéton"]))'
            : 'features = pipe("photo.jpg")\nprint(len(features[0]))';
        blocks.push({
          title: 'Python · Transformers Vision (Hugging Face)',
          subtitle: 'pip install transformers torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `pipe = pipeline("${task}", model="${repoId}")`,
            call,
          ].join('\n'),
        });
      } else {
        blocks.push({
          title: 'Python · Transformers Vision / VLM (Hugging Face)',
          subtitle: 'pip install transformers accelerate torch pillow',
          language: 'python',
          code: [
            'from transformers import pipeline',
            '',
            `pipe = pipeline("image-text-to-text", model="${repoId}", device_map="auto")`,
            'messages = [{"role": "user", "content": [{"type": "image", "url": "photo.jpg"}, {"type": "text", "text": "Décris les éléments détectés."}]}]',
            'print(pipe(text=messages, max_new_tokens=256))',
          ].join('\n'),
        });
      }
    } else if (model.category === 'Vidéo') {
      blocks.push({
        title: 'Python · Diffusers Vidéo (Hugging Face)',
        subtitle: 'pip install diffusers transformers accelerate torch',
        language: 'python',
        code: [
          'import torch',
          'from diffusers import DiffusionPipeline',
          '',
          `pipe = DiffusionPipeline.from_pretrained("${repoId}", torch_dtype=torch.bfloat16)`,
          'pipe.enable_model_cpu_offload()',
          'frames = pipe("Vue aérienne lente sur les Alpes au lever du soleil", num_frames=49).frames[0]',
        ].join('\n'),
      });
    } else if (model.category === 'Audio' || model.category === 'Text-to-Speech') {
      const isTtsOrAudioGen =
        model.category === 'Text-to-Speech' ||
        model.id.includes('audio') ||
        model.id.includes('bark');
      const task = isTtsOrAudioGen ? 'text-to-audio' : 'automatic-speech-recognition';
      const callLine = isTtsOrAudioGen
        ? 'audio = pipe("Bonjour, bienvenue sur Index IA.")'
        : 'result = pipe("extrait_audio.mp3")\nprint(result["text"])';
      blocks.push({
        title: 'Python · Transformers Audio (Hugging Face)',
        subtitle: 'pip install transformers torch torchaudio',
        language: 'python',
        code: [
          'from transformers import pipeline',
          '',
          `pipe = pipeline("${task}", model="${repoId}", device_map="auto")`,
          callLine,
        ].join('\n'),
      });
    } else {
      blocks.push({
        title: 'Python · Transformers (Hugging Face)',
        subtitle: 'pip install transformers accelerate torch',
        language: 'python',
        code: [
          'from transformers import pipeline',
          '',
          `pipe = pipeline("text-generation", model="${repoId}", device_map="auto")`,
          'messages = [{"role": "user", "content": "Explique le protocole MCP en 3 phrases."}]',
          'print(pipe(messages, max_new_tokens=256)[0]["generated_text"][-1]["content"])',
        ].join('\n'),
      });

      const ollama = getOllamaCommand(model, repoId);
      blocks.push({
        title: 'Terminal local · Ollama',
        subtitle: ollama.subtitle,
        language: 'bash',
        code: ollama.code,
      });

      blocks.push({
        title: 'Serveur OpenAI-compatible local · vLLM',
        subtitle: 'pip install vllm  ·  Expose http://localhost:8000/v1',
        language: 'bash',
        code: [
          `vllm serve "${repoId}" \\`,
          '  --port 8000 \\',
          '  --trust-remote-code',
        ].join('\n'),
      });
    }
    return blocks;
  }

  // Modèles API propriétaires
  if (model.labId === 'anthropic') {
    blocks.push({
      title: 'Python · SDK officiel Anthropic',
      subtitle: 'pip install anthropic  ·  export ANTHROPIC_API_KEY="..."',
      language: 'python',
      code: [
        'import anthropic',
        '',
        'client = anthropic.Anthropic()',
        'msg = client.messages.create(',
        `    model="${model.apiId}",`,
        '    max_tokens=512,',
        '    messages=[{"role": "user", "content": "Explique le protocole MCP en 3 phrases."}],',
        ')',
        'print(msg.content[0].text)',
      ].join('\n'),
    });
  } else if (model.labId === 'google') {
    blocks.push({
      title: 'Python · SDK officiel Google GenAI',
      subtitle: 'pip install google-genai  ·  export GEMINI_API_KEY="..."',
      language: 'python',
      code: [
        'from google import genai',
        '',
        'client = genai.Client()',
        'response = client.models.generate_content(',
        `    model="${model.apiId}",`,
        '    contents="Explique le protocole MCP en 3 phrases.",',
        ')',
        'print(response.text)',
      ].join('\n'),
    });
  } else if (model.labId === 'elevenlabs') {
    blocks.push({
      title: 'Python · SDK officiel ElevenLabs',
      subtitle: 'pip install elevenlabs  ·  export ELEVENLABS_API_KEY="..."',
      language: 'python',
      code: [
        'from elevenlabs.client import ElevenLabs',
        '',
        'client = ElevenLabs()',
        'audio = client.text_to_speech.convert(',
        '    text="Bonjour, bienvenue sur Index IA.",',
        '    voice_id="JBFqnCBsd6RMkjVDRZzb",',
        `    model_id="${model.apiId}",`,
        ')',
      ].join('\n'),
    });
  } else {
    const nativeId = LAB_TO_NATIVE_PROVIDER[model.labId];
    const provider = nativeId ? PROVIDER_META[nativeId] : PROVIDER_META.openrouter;
    const baseUrl = provider.endpointUrl.replace(/\/chat\/completions$/, '');
    const modelArg = nativeId ? model.apiId : getOpenRouterModelId(model);
    const needsBaseUrl = nativeId !== 'openai';
    blocks.push({
      title: `Python · SDK OpenAI (${provider.label})`,
      subtitle: `pip install openai  ·  export ${provider.envVar}="..."`,
      language: 'python',
      code: [
        'import os',
        'from openai import OpenAI',
        '',
        needsBaseUrl
          ? `client = OpenAI(api_key=os.environ["${provider.envVar}"], base_url="${baseUrl}")`
          : 'client = OpenAI()',
        'res = client.chat.completions.create(',
        `    model="${modelArg}",`,
        '    messages=[{"role": "user", "content": "Explique le protocole MCP en 3 phrases."}],',
        ')',
        'print(res.choices[0].message.content)',
      ].join('\n'),
    });
  }

  return blocks;
}

export function getFineTuningGuide(model: AIModel): FineTuningGuide {
  const repoId = getHfRepoId(model);

  if (model.lifecycle === 'deprecated') {
    return {
      supported: false,
      mode: 'unsupported',
      methodLabel: 'Modèle archivé',
      vramEstimate: 'Non recommandé',
      summary:
        'Ce modèle est retiré du service actif. Il est recommandé de baser tout nouveau fine-tuning sur son successeur à l’état de l’art.',
      blocks: [],
    };
  }

  // 1. Open weights Texte / Code / Raisonnement / Omnicanal / Edge
  if (model.openWeights && isTextChatTestable(model)) {
    const p = model.parametersB ?? 14;
    let vramEstimate = '1× GPU 16–24 Go (Colab T4/L4, RTX 4090) en QLoRA 4-bit';
    if (p > 10 && p <= 35) {
      vramEstimate = '1× GPU 48–80 Go (A100 / H100) en QLoRA 4-bit';
    } else if (p > 35 && p <= 125) {
      vramEstimate = '2 à 4× GPU 80 Go (A100 / H100) — FSDP + QLoRA';
    } else if (p > 125) {
      vramEstimate = 'Cluster multi-nœuds H100/B200 (ou LoRA managé Together / Fireworks)';
    }

    return {
      supported: true,
      mode: 'qlora',
      methodLabel: 'QLoRA 4-bit · TRL + PEFT',
      vramEstimate,
      summary:
        'Fine-tuning supervisé (SFT) par adaptateurs LoRA 4-bit : seuls ~1 à 2 % des poids sont entraînés, réduisant fortement le coût GPU tout en conservant les performances du modèle de base.',
      blocks: [
        {
          title: 'Python · Fine-tuning QLoRA (TRL + PEFT)',
          subtitle: 'pip install trl peft bitsandbytes datasets accelerate transformers',
          language: 'python',
          code: [
            'import torch',
            'from datasets import load_dataset',
            'from peft import LoraConfig',
            'from transformers import AutoModelForCausalLM, BitsAndBytesConfig',
            'from trl import SFTConfig, SFTTrainer',
            '',
            `model_id = "${repoId}"`,
            'bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)',
            'model = AutoModelForCausalLM.from_pretrained(model_id, quantization_config=bnb, device_map="auto")',
            'dataset = load_dataset("json", data_files="train.jsonl", split="train")',
            '',
            'lora = LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM")',
            'trainer = SFTTrainer(',
            '    model=model,',
            '    train_dataset=dataset,',
            '    peft_config=lora,',
            '    args=SFTConfig(output_dir="./out-lora", num_train_epochs=2, per_device_train_batch_size=2, bf16=True),',
            ')',
            'trainer.train()',
          ].join('\n'),
        },
        {
          title: 'Format de jeu de données attendu · train.jsonl',
          subtitle: '1 conversation JSON par ligne (format messages standard)',
          language: 'json',
          code:
            '{"messages": [{"role": "user", "content": "Résume cette clause contractuelle..."}, {"role": "assistant", "content": "Points clés : ..."}]}',
        },
      ],
    };
  }

  // 2. Open weights Image Génération (Diffusers LoRA)
  if (model.openWeights && model.category === 'Image Génération') {
    const p = model.parametersB ?? 12;
    return {
      supported: true,
      mode: 'diffusers-lora',
      methodLabel: 'LoRA Visuel · Diffusers / AI-Toolkit',
      vramEstimate:
        p <= 8
          ? '1× GPU 16–24 Go (RTX 4090 / L4)'
          : '1× GPU 24–48 Go (RTX 4090 / A100) avec offload',
      summary:
        'Entraînement d’un adaptateur LoRA visuel sur 15 à 50 images légendées pour spécialiser le modèle sur un style graphique, un produit ou une identité de marque.',
      blocks: [
        {
          title: 'CLI · Diffusers LoRA DreamBooth',
          subtitle: 'pip install diffusers accelerate peft bitsandbytes',
          language: 'bash',
          code: [
            'accelerate launch train_dreambooth_lora.py \\',
            `  --pretrained_model_name_or_path="${repoId}" \\`,
            '  --instance_data_dir="./dataset_images" \\',
            '  --output_dir="./lora-style" \\',
            '  --instance_prompt="photo de produit style marque_x" \\',
            '  --rank=16 --max_train_steps=1000 --learning_rate=1e-4',
          ].join('\n'),
        },
      ],
    };
  }

  // 2b. Open weights Computer Vision (YOLO, TensorFlow/Keras, Détection & Segmentation)
  if (model.openWeights && model.category === 'CV') {
    if (model.labId === 'ultralytics') {
      const ptFile =
        model.id === 'yolo26'
          ? 'yolo26n.pt'
          : model.id === 'yolo11'
            ? 'yolo11n.pt'
            : 'yolov8n.pt';
      return {
        supported: true,
        mode: 'cv-transfer',
        methodLabel: 'Fine-tuning Ultralytics YOLO',
        vramEstimate: '1× GPU 8–16 Go (Colab T4, RTX 3060/4070) · quelques minutes',
        summary:
          'Transfer learning ultra-rapide sur vos propres classes d’objets annotées au format YOLO (images + labels .txt et fichier data.yaml), puis export direct en ONNX, TensorRT ou TFLite.',
        blocks: [
          {
            title: 'Python · Entraînement personnalisé YOLO',
            subtitle: 'pip install ultralytics',
            language: 'python',
            code: [
              'from ultralytics import YOLO',
              '',
              `model = YOLO("${ptFile}")`,
              'model.train(data="dataset.yaml", epochs=50, imgsz=640, batch=16)',
              'model.export(format="onnx")  # ou "tflite", "engine", "coreml"',
            ].join('\n'),
          },
        ],
      };
    }

    if (model.id.startsWith('tf-')) {
      const kerasClass =
        model.id === 'tf-efficientnet-b7' ? 'EfficientNetB7' : 'MobileNetV2';
      return {
        supported: true,
        mode: 'cv-transfer',
        methodLabel: 'Transfer Learning · TensorFlow / Keras',
        vramEstimate: '1× GPU 8–16 Go (Colab T4 / RTX grand public) ou CPU',
        summary:
          'Transfer learning classique sous TensorFlow / Keras : on gèle le backbone pré-entraîné sur ImageNet, on entraîne une tête de classification sur vos classes métier, puis on exporte en SavedModel ou TFLite.',
        blocks: [
          {
            title: `Python · Fine-tuning TensorFlow (${kerasClass})`,
            subtitle: 'pip install tensorflow',
            language: 'python',
            code: [
              'import tensorflow as tf',
              '',
              `base = tf.keras.applications.${kerasClass}(include_top=False, weights="imagenet", input_shape=(224, 224, 3))`,
              'base.trainable = False',
              'model = tf.keras.Sequential([base, tf.keras.layers.GlobalAveragePooling2D(), tf.keras.layers.Dense(5, activation="softmax")])',
              'model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])',
              'model.fit(train_ds, validation_data=val_ds, epochs=10)',
            ].join('\n'),
          },
        ],
      };
    }

    return {
      supported: true,
      mode: 'cv-transfer',
      methodLabel: 'Fine-tuning CV · PyTorch / Transformers Trainer',
      vramEstimate:
        (model.parametersB ?? 1) <= 2
          ? '1× GPU 12–24 Go (Colab T4/L4, RTX 4090)'
          : '1× GPU 48–80 Go (A100 / H100) en QLoRA',
      summary:
        'Spécialisation par transfer learning sur vos jeux de données annotés (COCO JSON, masques de segmentation ou paires image-texte) avec PyTorch / Hugging Face Trainer.',
      blocks: [
        {
          title: 'Python · Chargement pour fine-tuning CV',
          subtitle: 'pip install transformers datasets accelerate torch',
          language: 'python',
          code: [
            'from transformers import AutoImageProcessor, AutoModelForObjectDetection',
            '',
            `processor = AutoImageProcessor.from_pretrained("${repoId}")`,
            `model = AutoModelForObjectDetection.from_pretrained("${repoId}", ignore_mismatched_sizes=True)`,
          ].join('\n'),
        },
      ],
    };
  }

  // 3. API Fine-tuning propriétaire (OpenAI, Mistral, Google, Cohere)
  if (model.labId === 'openai' && isTextChatTestable(model)) {
    return {
      supported: true,
      mode: 'api',
      methodLabel: 'API Fine-tuning managé (OpenAI)',
      vramEstimate: '0 Go local · Exécution 100 % cloud OpenAI',
      summary:
        'OpenAI propose le fine-tuning supervisé (SFT) et par renforcement (RFT) directement par API à partir d’un fichier JSONL de conversations.',
      blocks: [
        {
          title: 'Python · Job de Fine-tuning OpenAI',
          subtitle: 'pip install openai  ·  export OPENAI_API_KEY="..."',
          language: 'python',
          code: [
            'from openai import OpenAI',
            '',
            'client = OpenAI()',
            'file = client.files.create(file=open("train.jsonl", "rb"), purpose="fine-tune")',
            'job = client.fine_tuning.jobs.create(',
            '    training_file=file.id,',
            `    model="${model.apiId}",`,
            ')',
            'print(job.id, job.status)',
          ].join('\n'),
        },
      ],
    };
  }

  if (model.labId === 'mistral' && isTextChatTestable(model)) {
    return {
      supported: true,
      mode: 'api',
      methodLabel: 'API Fine-tuning managé (La Plateforme)',
      vramEstimate: '0 Go local · Hébergement UE Mistral',
      summary:
        'Mistral La Plateforme permet de lancer un job de fine-tuning LoRA managé en Europe à partir de vos exemples JSONL.',
      blocks: [
        {
          title: 'Python · Job de Fine-tuning Mistral',
          subtitle: 'pip install mistralai  ·  export MISTRAL_API_KEY="..."',
          language: 'python',
          code: [
            'import os',
            'from mistralai import Mistral',
            '',
            'client = Mistral(api_key=os.environ["MISTRAL_API_KEY"])',
            'uploaded = client.files.upload(file={"file_name": "train.jsonl", "content": open("train.jsonl", "rb")}, purpose="fine-tune")',
            'job = client.fine_tuning.jobs.create(',
            `    model="${model.apiId}",`,
            '    training_files=[{"file_id": uploaded.id, "weight": 1}],',
            '    hyperparameters={"training_steps": 100, "learning_rate": 0.0001},',
            ')',
            'print(job.id)',
          ].join('\n'),
        },
      ],
    };
  }

  if (model.labId === 'google' && isTextChatTestable(model)) {
    return {
      supported: true,
      mode: 'api',
      methodLabel: 'Supervised Tuning · Vertex AI / GenAI',
      vramEstimate: '0 Go local · Exécution cloud Google',
      summary:
        'Les modèles Gemini prennent en charge le Supervised Fine-Tuning sur Google Cloud Vertex AI à partir d’exemples JSONL stockés dans Cloud Storage.',
      blocks: [
        {
          title: 'Python · Vertex AI Supervised Tuning',
          subtitle: 'pip install google-genai',
          language: 'python',
          code: [
            'from google import genai',
            'from google.genai import types',
            '',
            'client = genai.Client(vertexai=True, project="mon-projet-gcp", location="europe-west1")',
            'job = client.tunings.tune(',
            `    base_model="${model.apiId}",`,
            '    training_dataset=types.TuningDataset(gcs_uri="gs://mon-bucket/train.jsonl"),',
            ')',
            'print(job.name)',
          ].join('\n'),
        },
      ],
    };
  }

  return {
    supported: false,
    mode: 'unsupported',
    methodLabel: 'Non fine-tunable directement',
    vramEstimate: 'Privilégier Prompting, Skills ou RAG',
    summary:
      'Ce modèle propriétaire ne propose pas de fine-tuning public des poids. Pour l’adapter à vos données métier, privilégiez le RAG, les instructions système structurées, les Skills ou un modèle open weights équivalent.',
    blocks: [],
  };
}
