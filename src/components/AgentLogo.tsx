import React from 'react';

// Logos currentColor inline (s'adaptent automatiquement aux modes clair & sombre)
import cursorRaw from '@lobehub/icons-static-svg/icons/cursor.svg?raw';
import windsurfRaw from '@lobehub/icons-static-svg/icons/windsurf.svg?raw';
import githubcopilotRaw from '@lobehub/icons-static-svg/icons/githubcopilot.svg?raw';
import clineRaw from '@lobehub/icons-static-svg/icons/cline.svg?raw';
import opencodeRaw from '@lobehub/icons-static-svg/icons/opencode.svg?raw';
import hermesagentRaw from '@lobehub/icons-static-svg/icons/hermesagent.svg?raw';
import v0Raw from '@lobehub/icons-static-svg/icons/v0.svg?raw';
import roocodeRaw from '@lobehub/icons-static-svg/icons/roocode.svg?raw';
import manusRaw from '@lobehub/icons-static-svg/icons/manus.svg?raw';
import kilocodeRaw from '@lobehub/icons-static-svg/icons/kilocode.svg?raw';
import gooseRaw from '@lobehub/icons-static-svg/icons/goose.svg?raw';
import githubRaw from '@lobehub/icons-static-svg/icons/github.svg?raw';

// Logos multi-couleurs officiels (rendus en <img> pour éviter les collisions d'IDs SVG)
import antigravityLogo from '@lobehub/icons-static-svg/icons/antigravity-color.svg';
import claudecodeLogo from '@lobehub/icons-static-svg/icons/claudecode-color.svg';
import codexLogo from '@lobehub/icons-static-svg/icons/codex-color.svg';
import geminicliLogo from '@lobehub/icons-static-svg/icons/geminicli-color.svg';
import openclawLogo from '@lobehub/icons-static-svg/icons/openclaw-color.svg';
import devinLogo from '@lobehub/icons-static-svg/icons/devin-color.svg';
import lovableLogo from '@lobehub/icons-static-svg/icons/lovable-color.svg';
import kiroLogo from '@lobehub/icons-static-svg/icons/kiro-color.svg';
import replitLogo from '@lobehub/icons-static-svg/icons/replit-color.svg';
import openhandsLogo from '@lobehub/icons-static-svg/icons/openhands-color.svg';
import traeLogo from '@lobehub/icons-static-svg/icons/trae-color.svg';
import ampLogo from '@lobehub/icons-static-svg/icons/amp-color.svg';
import junieLogo from '@lobehub/icons-static-svg/icons/junie-color.svg';
import mistralLogo from '@lobehub/icons-static-svg/icons/mistral-color.svg';
import qwenLogo from '@lobehub/icons-static-svg/icons/qwen-color.svg';
import qoderLogo from '@lobehub/icons-static-svg/icons/qoder-color.svg';
import zencoderLogo from '@lobehub/icons-static-svg/icons/zencoder-color.svg';

const AIDER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;
const BOLT_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.2 2L4 13.5h6.6L9.8 22 20 10.5h-6.6L13.2 2z"/></svg>`;

const RAW_CURRENT_COLOR_AGENT_LOGOS: Record<string, string> = {
  cursor: cursorRaw,
  windsurf: windsurfRaw,
  'github-copilot': githubcopilotRaw,
  cline: clineRaw,
  opencode: opencodeRaw,
  'hermes-agent': hermesagentRaw,
  v0: v0Raw,
  'roo-code': roocodeRaw,
  manus: manusRaw,
  'kilo-code': kilocodeRaw,
  goose: gooseRaw,
  aider: AIDER_SVG,
  'bolt-new': BOLT_SVG,
};

const IMAGE_COLOR_AGENT_LOGOS: Record<string, string> = {
  antigravity: antigravityLogo,
  'claude-code': claudecodeLogo,
  codex: codexLogo,
  'gemini-cli': geminicliLogo,
  openclaw: openclawLogo,
  devin: devinLogo,
  lovable: lovableLogo,
  kiro: kiroLogo,
  'replit-agent': replitLogo,
  openhands: openhandsLogo,
  trae: traeLogo,
  amp: ampLogo,
  'jetbrains-junie': junieLogo,
  'mistral-vibe': mistralLogo,
  'qwen-code': qwenLogo,
  qoder: qoderLogo,
  zencoder: zencoderLogo,
};

interface AgentLogoProps {
  agentId: string;
  className?: string;
}

export const AgentLogo: React.FC<AgentLogoProps> = ({ agentId, className = 'w-8 h-8' }) => {
  const rawSvg = RAW_CURRENT_COLOR_AGENT_LOGOS[agentId];
  if (rawSvg) {
    return (
      <span
        className={`raw-svg-logo inline-flex items-center justify-center shrink-0 ${className}`}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: rawSvg }}
      />
    );
  }

  const imgSrc = IMAGE_COLOR_AGENT_LOGOS[agentId];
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
      <rect x="4" y="4" width="16" height="16" rx="3" />
    </svg>
  );
};

export const GitHubIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <span
    className={`raw-svg-logo inline-flex items-center justify-center shrink-0 ${className}`}
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: githubRaw }}
  />
);
