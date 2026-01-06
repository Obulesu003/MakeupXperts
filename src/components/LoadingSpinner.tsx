"use client";

type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  color?: "primary" | "white" | "gold";
};

export default function LoadingSpinner({
  size = "md",
  color = "primary",
}: LoadingSpinnerProps) {
  return (
    <div className={`spinner spinner-${size} spinner-${color}`}>
      <div className="spinner-circle" />
      <style jsx>{`
        .spinner {
          display: inline-block;
        }

        .spinner-circle {
          border-radius: 50%;
          border-style: solid;
          animation: spin 0.8s linear infinite;
        }

        /* Sizes */
        .spinner-sm .spinner-circle {
          width: 16px;
          height: 16px;
          border-width: 2px;
        }

        .spinner-md .spinner-circle {
          width: 24px;
          height: 24px;
          border-width: 3px;
        }

        .spinner-lg .spinner-circle {
          width: 40px;
          height: 40px;
          border-width: 4px;
        }

        /* Colors */
        .spinner-primary .spinner-circle {
          border-color: #10b981;
          border-top-color: transparent;
        }

        .spinner-white .spinner-circle {
          border-color: #ffffff;
          border-top-color: transparent;
        }

        .spinner-gold .spinner-circle {
          border-color: #d4af37;
          border-top-color: transparent;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
