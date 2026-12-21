"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ui/Toast";
import { secrets, useSecretFinds, type SecretId } from "@/lib/secrets";

const total = Object.keys(secrets).length;

/** Announces each secret the first time it is found, with the running count. */
export function SecretToast() {
  const toast = useToast();
  const onFind = useCallback(
    (id: SecretId, count: number) => toast(`${secrets[id]} · ${count} of ${total} secrets found`),
    [toast],
  );
  useSecretFinds(onFind);
  return null;
}
