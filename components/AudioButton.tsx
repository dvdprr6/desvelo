"use client";

import { useSyncExternalStore } from "react";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import IconButton, { type IconButtonProps } from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { isSpeechSupported, speak } from "@/lib/speech";
import type { VoiceLocale } from "@/lib/types";

interface AudioButtonProps extends Omit<IconButtonProps, "onClick"> {
  text: string;
  locale: VoiceLocale;
  label?: string;
}

function noopSubscribe() {
  return () => {};
}

function getServerSupportSnapshot() {
  return true;
}

export default function AudioButton({ text, locale, label = "Play pronunciation", ...iconButtonProps }: AudioButtonProps) {
  const supported = useSyncExternalStore(noopSubscribe, isSpeechSupported, getServerSupportSnapshot);

  if (!supported) return null;

  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          onClick={(event) => {
            event.stopPropagation();
            speak(text, locale);
          }}
          aria-label={label}
          {...iconButtonProps}
        >
          <VolumeUpRoundedIcon fontSize="inherit" />
        </IconButton>
      </span>
    </Tooltip>
  );
}
