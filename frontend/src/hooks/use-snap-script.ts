import { useEffect, useState } from "react";

const SCRIPT_ID = "midtrans-snap";

/**
 * Memuat script Midtrans Snap sekali saja, dengan URL & client key dari API.
 * Tidak melakukan apa pun kalau donasi online dimatikan (config undefined).
 */
export function useSnapScript(config?: { snap_js_url: string; client_key: string }) {
  const [ready, setReady] = useState(() => Boolean(window.snap));

  useEffect(() => {
    if (!config || window.snap) return;

    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = config.snap_js_url;
      script.dataset.clientKey = config.client_key;
      script.async = true;
      document.body.appendChild(script);
    }

    const onLoad = () => setReady(true);
    script.addEventListener("load", onLoad);
    return () => script?.removeEventListener("load", onLoad);
  }, [config]);

  return ready;
}
