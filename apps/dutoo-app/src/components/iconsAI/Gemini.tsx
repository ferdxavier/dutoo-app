import { type SVGProps } from "react";

interface GoogleGeminiProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const GoogleGemini = ({ size = 20, ...props }: GoogleGeminiProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor" // Define que o preenchimento padrão é a cor do texto
    {...props}
  >
    <path
      fill="currentColor" // Segue a cor do chamador
      stroke="currentColor" // Segue a cor do chamador
      strokeWidth="0.5" // Stroke leve apenas para suavizar as bordas se necessário
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12a9 9 0 0 0 9-9a9 9 0 0 0 9 9a9 9 0 0 0-9 9a9 9 0 0 0-9-9"
    />
  </svg>
);
