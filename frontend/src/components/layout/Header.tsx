import { CirclePlus, LogOut } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { asset, imageUrl } from "@/utils/formatters";

interface HeaderProps {
  onCreate?: () => void;
}

export function Header({ onCreate }: HeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#E5E5E5] bg-white px-6">
      <div className="mx-auto flex h-full w-full max-w-[1220px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2" aria-label="FitMeet Home">
          <img src={asset("fitmeet-logo.png")} alt="FitMeet" className="h-10 w-[122px] object-contain" />
        </Link>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={onCreate}
            className="h-auto gap-1.5 rounded-lg bg-[#22C55E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16A34A]"
          >
            <CirclePlus className="size-4" />
            <span className="hidden sm:inline">Criar atividade</span>
          </Button>
          <Link to="/perfil" className="relative block" aria-label="Perfil">
            <img
              src={imageUrl(user?.avatar, "header-avatar-default.png")}
              alt={user?.name ?? "Perfil"}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src = asset("header-avatar-default.png");
              }}
              className="ml-3 size-10 cursor-pointer rounded-full border-2 border-[#22C55E] object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-[#22C55E] text-[10px] font-bold text-white">
              {user?.level ?? 1}
            </span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="hidden rounded-lg p-2 text-[#404040] hover:bg-[#F5F5F5] sm:block"
            aria-label="Sair"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
