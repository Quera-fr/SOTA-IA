import React from 'react';

// Inline currentColor official SVGs (adapt automatically to light & dark modes)
import openaiRaw from '@lobehub/icons-static-svg/icons/openai.svg?raw';
import anthropicRaw from '@lobehub/icons-static-svg/icons/anthropic.svg?raw';
import xaiRaw from '@lobehub/icons-static-svg/icons/xai.svg?raw';
import elevenlabsRaw from '@lobehub/icons-static-svg/icons/elevenlabs.svg?raw';
import midjourneyRaw from '@lobehub/icons-static-svg/icons/midjourney.svg?raw';
import bflRaw from '@lobehub/icons-static-svg/icons/bfl.svg?raw';
import kimiRaw from '@lobehub/icons-static-svg/icons/kimi-color.svg?raw';
import runwayRaw from '@lobehub/icons-static-svg/icons/runway.svg?raw';
import yiRaw from '@lobehub/icons-static-svg/icons/yi-color.svg?raw';
import ibmRaw from '@lobehub/icons-static-svg/icons/ibm.svg?raw';
import ai21Raw from '@lobehub/icons-static-svg/icons/ai21.svg?raw';
import sunoRaw from '@lobehub/icons-static-svg/icons/suno.svg?raw';

// Crisp currentColor geometric mark for Ultralytics (YOLO)
const ultralyticsRaw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><path d="M7.5 7.5v5.2c0 2.5 2 4.3 4.5 4.3s4.5-1.8 4.5-4.3V7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="11.5" r="1.4" fill="currentColor"/></svg>`;

// Multi-color / gradient official SVGs (rendered via <img> to prevent gradient ID collisions)
import deepmindLogo from '@lobehub/icons-static-svg/icons/deepmind-color.svg';
import metaLogo from '@lobehub/icons-static-svg/icons/meta-color.svg';
import qwenLogo from '@lobehub/icons-static-svg/icons/qwen-color.svg';
import mistralLogo from '@lobehub/icons-static-svg/icons/mistral-color.svg';
import deepseekLogo from '@lobehub/icons-static-svg/icons/deepseek-color.svg';
import cohereLogo from '@lobehub/icons-static-svg/icons/cohere-color.svg';
import perplexityLogo from '@lobehub/icons-static-svg/icons/perplexity-color.svg';
import bytedanceLogo from '@lobehub/icons-static-svg/icons/bytedance-color.svg';
import microsoftLogo from '@lobehub/icons-static-svg/icons/microsoft-color.svg';
import nvidiaLogo from '@lobehub/icons-static-svg/icons/nvidia-color.svg';
import zhipuLogo from '@lobehub/icons-static-svg/icons/zhipu-color.svg';
import novaLogo from '@lobehub/icons-static-svg/icons/nova-color.svg';
import hunyuanLogo from '@lobehub/icons-static-svg/icons/hunyuan-color.svg';
import stabilityLogo from '@lobehub/icons-static-svg/icons/stability-color.svg';
import klingLogo from '@lobehub/icons-static-svg/icons/kling-color.svg';
import minimaxLogo from '@lobehub/icons-static-svg/icons/minimax-color.svg';
import baiduLogo from '@lobehub/icons-static-svg/icons/baidu-color.svg';
import lumaLogo from '@lobehub/icons-static-svg/icons/luma-color.svg';
import huggingfaceLogo from '@lobehub/icons-static-svg/icons/huggingface-color.svg';

const RAW_CURRENT_COLOR_LOGOS: Record<string, string> = {
  openai: openaiRaw,
  anthropic: anthropicRaw,
  xai: xaiRaw,
  elevenlabs: elevenlabsRaw,
  midjourney: midjourneyRaw,
  bfl: bflRaw,
  moonshot: kimiRaw,
  runway: runwayRaw,
  '01ai': yiRaw,
  ibm: ibmRaw,
  ai21: ai21Raw,
  suno: sunoRaw,
  ultralytics: ultralyticsRaw,
};

const IMAGE_COLOR_LOGOS: Record<string, string> = {
  google: deepmindLogo,
  meta: metaLogo,
  qwen: qwenLogo,
  mistral: mistralLogo,
  deepseek: deepseekLogo,
  cohere: cohereLogo,
  perplexity: perplexityLogo,
  bytedance: bytedanceLogo,
  microsoft: microsoftLogo,
  nvidia: nvidiaLogo,
  zhipu: zhipuLogo,
  amazon: novaLogo,
  tencent: hunyuanLogo,
  stability: stabilityLogo,
  kling: klingLogo,
  minimax: minimaxLogo,
  baidu: baiduLogo,
  luma: lumaLogo,
};

interface LabLogoProps {
  labId: string;
  className?: string;
}

/**
 * Vrais logos vectoriels officiels des 30 laboratoires d'IA.
 */
export const LabLogo: React.FC<LabLogoProps> = ({ labId, className = 'w-8 h-8' }) => {
  const rawSvg = RAW_CURRENT_COLOR_LOGOS[labId];
  if (rawSvg) {
    return (
      <span
        className={`raw-svg-logo inline-flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: rawSvg }}
      />
    );
  }

  const imgSrc = IMAGE_COLOR_LOGOS[labId];
  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt=""
        aria-hidden="true"
        className={`${className} object-contain shrink-0 select-none`}
        draggable={false}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} stroke-current fill-none`}
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
};

export const HuggingFaceIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <img
    src={huggingfaceLogo}
    alt=""
    aria-hidden="true"
    className={`${className} object-contain inline-block shrink-0 select-none`}
    draggable={false}
  />
);
