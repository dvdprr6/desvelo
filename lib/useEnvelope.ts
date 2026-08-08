"use client";

import { useSyncExternalStore } from "react";
import { getEnvelopeSnapshot, getServerEnvelopeSnapshot, subscribeToEnvelope } from "./storage";

export function useEnvelope() {
  return useSyncExternalStore(subscribeToEnvelope, getEnvelopeSnapshot, getServerEnvelopeSnapshot);
}
