import type { ReactNode } from "react";

import { asset } from "@/utils/formatters";

interface AuthLayoutProps {
  children: ReactNode;
  variant: "login" | "register";
}

export function AuthLayout({ children, variant }: AuthLayoutProps) {
  const imageAlt = variant === "login" ? "Pessoas treinando ao ar livre" : "Pessoa treinando ao ar livre";

  return (
    <main className="min-h-screen bg-white lg:grid lg:h-screen lg:grid-cols-2">
      <section className="hidden h-screen p-3 lg:block">
        <img
          src={asset("auth-photo.png")}
          alt={imageAlt}
          loading="eager"
          className="h-full w-full rounded-xl object-cover"
        />
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12 lg:min-h-0 lg:overflow-y-auto lg:px-10 lg:py-12">
        <div className="flex w-80 max-w-full flex-col gap-9">
          <img src={asset("fitmeet-logo.png")} alt="FitMeet" className="h-10 w-[122px] object-contain" />

          {children}
        </div>
      </section>
    </main>
  );
}
