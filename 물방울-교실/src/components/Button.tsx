import { ReactNode, MouseEvent } from "react";

interface ButtonProps {
  id?: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'yellow' | 'green' | 'danger' | 'pink' | 'outline' | 'amber';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  title?: string;
}

export default function Button({
  id,
  children,
  variant = 'primary',
  size = 'md',
  className = "",
  onClick,
  disabled,
  type = "button",
  title,
  ...props
}: ButtonProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#5A5A40] hover:bg-[#6C6C4E] text-white font-semibold shadow-sm hover:shadow-md border-b-4 border-[#3D3D2B] active:border-b-0 active:translate-y-[4px]';
      case 'secondary':
        return 'bg-[#E2F0CB] hover:bg-[#D4EAB3] text-[#454D32] font-semibold border-b-4 border-[#B1C88B] active:border-b-0 active:translate-y-[4px]';
      case 'yellow':
        return 'bg-[#FFF9DB] hover:bg-[#FFF3B8] text-[#8C7B44] font-bold border-b-4 border-[#D3C488] active:border-b-0 active:translate-y-[4px]';
      case 'amber':
        return 'bg-[#FFDAC1] hover:bg-[#FFCB9E] text-[#8C5A3C] font-bold border-b-4 border-[#E0AF87] active:border-b-0 active:translate-y-[4px]';
      case 'green':
        return 'bg-[#B5EAD7] hover:bg-[#9FDCC5] text-[#2F5245] font-semibold border-b-4 border-[#83CCA1] active:border-b-0 active:translate-y-[4px]';
      case 'danger':
        return 'bg-[#FFB7B2] hover:bg-[#FFA59E] text-[#7A3631] font-semibold border-b-4 border-[#E0948F] active:border-b-0 active:translate-y-[4px]';
      case 'pink':
        return 'bg-[#FFC6FF] hover:bg-[#FFA9FF] text-[#6E3C6E] font-semibold border-b-4 border-[#D98CD9] active:border-b-0 active:translate-y-[4px]';
      case 'outline':
        return 'border-2 border-[#E8E6D9] bg-white hover:bg-[#FDFCF0] text-[#5A5A40] font-semibold active:translate-y-[1px]';
      default:
        return 'bg-[#D1D1CB] hover:bg-[#C2C2BB] text-[#4A4A4A] font-semibold active:translate-y-[1px]';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-xs rounded-xl';
      case 'lg':
        return 'px-6 py-3 text-lg rounded-2xl';
      case 'xl':
        return 'px-8 py-4 text-xl rounded-2xl title-font';
      default:
        return 'px-5 py-2.5 text-sm rounded-xl';
    }
  };

  return (
    <button
      id={id || `btn_gen_${Math.random().toString(36).substr(2, 5)}`}
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex items-center justify-center transition-all cursor-pointer select-none focus:outline-none disabled:opacity-50 disabled:pointer-events-none ${getVariantStyles()} ${getSizeStyles()} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
