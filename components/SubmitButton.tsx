import Image from "next/image";

import { Button } from "./ui/button";

interface ButtonProps {
  isLoading: boolean;
  className?: string;
  children: React.ReactNode;
}

const SubmitButton = ({ isLoading, className, children }: ButtonProps) => {
  return (
    <Button
      type="submit"
      disabled={isLoading}
      className={
        className ??
        "w-full bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-2.5 rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5"
      }
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <Image
            src="/assets/icons/loader.svg"
            alt="loader"
            width={16}
            height={16}
            className="animate-spin"
          />
          Loading...
        </div>
      ) : (
        children
      )}
    </Button>
  );
};

export default SubmitButton;
