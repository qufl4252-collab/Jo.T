import { ReactNode } from "react";

interface CardProps {
  id?: string;
  children: ReactNode;
  className?: string;
  variant?: 'white' | 'primary' | 'secondary' | 'yellow' | 'accent' | 'green' | 'pink';
  hoverEffect?: boolean;
}

export default function Card({ id, children, className = "", variant = "white", hoverEffect = false }: CardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#FDFCF0] border-[#E8E6D9] text-[#5A5A40]';
      case 'secondary':
        return 'bg-[#F5F2F7] border-[#E0D7E8] text-[#513663]';
      case 'yellow':
        return 'bg-[#FFF9DB] border-[#F2E8A6] text-[#8C7B44]';
      case 'accent':
        return 'bg-[#FFF5EE] border-[#FFDAC1] text-[#8C5A3C]';
      case 'green':
        return 'bg-[#E2F0CB] border-[#D4E8B0] text-[#454D32]';
      case 'pink':
        return 'bg-[#FFF0F5] border-[#FFD5EC] text-[#8C3A5A]';
      default:
        return 'bg-white border-[#E8E6D9] text-[#4A4A4A]';
    }
  };

  return (
    <div
      id={id || `card_gen_${Math.random().toString(36).substr(2, 5)}`}
      className={`border rounded-[32px] p-6 shadow-xs ${getVariantStyles()} ${
        hoverEffect ? "transition-all duration-300 hover:shadow-sm hover:scale-[1.01]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
