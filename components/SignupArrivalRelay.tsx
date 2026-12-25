"use client";

import { useEffect } from "react";
import { ARRIVAL_PARAM, encodeArrival, firstArrival } from "@/lib/signupArrival";

const SIGNUP_PATHS = ["/login", "/signup", "/checkout", "/ressources"];

/**
 * Retient la page d'arrivée, puis la transmet aux liens qui rechargent tout : création de compte et paiement Stripe.
 * Le clic suit toujours son cours. Un lien déjà rattaché à un compte n'est jamais modifié.
 */
export function SignupArrivalRelay() {
  useEffect(() => {
    const reference = encodeArrival(firstArrival());
    if (!reference) return;
    const relay = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || !URL.canParse(link.href)) return;
      const url = new URL(link.href);
      const key = url.origin === window.location.origin && SIGNUP_PATHS.includes(url.pathname) ? ARRIVAL_PARAM : url.origin === "https://buy.stripe.com" ? "client_reference_id" : null;
      if (!key || url.searchParams.has(key)) return;
      url.searchParams.set(key, reference);
      link.href = url.href;
    };
    document.addEventListener("click", relay, true);
    return () => document.removeEventListener("click", relay, true);
  }, []);
  return null;
}
