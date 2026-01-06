import LoadingSpinner from "@/components/LoadingSpinner";

export default function Loading() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "60vh",
        width: "100%",
      }}
    >
      <LoadingSpinner size="lg" color="gold" />
    </div>
  );
}
