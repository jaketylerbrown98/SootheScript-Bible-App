import { useEffect, useRef } from "react";

interface AdBannerProps {
  className?: string;
}

export function AdBanner({ className = "" }: AdBannerProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      const win = window as Window & { adsbygoogle?: unknown[] };
      if (win.adsbygoogle) {
        win.adsbygoogle.push({});
      }
    } catch {
    }
  }, []);

  return (
    <div className={`w-full flex flex-col items-center ${className}`}>
      <div ref={adRef} className="w-full max-w-md mx-auto">
        <ins
          className="adsbygoogle"
          style={{ display: "block", minHeight: "50px" }}
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXXX"
          data-ad-slot="XXXXXXXXXX"
          data-ad-format="horizontal"
          data-full-width-responsive="true"
        />
      </div>
      <p className="text-[9px] text-muted-foreground/50 mt-0.5 tracking-wide uppercase">Advertisement</p>
    </div>
  );
}
