import katex from "katex";
import "katex/dist/katex.min.css";
export default function Equations({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((eq) => (
        <div
          key={eq}
          className="eq"
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(eq, {
              displayMode: true,
              throwOnError: false,
            }),
          }}
        />
      ))}
    </>
  );
}
