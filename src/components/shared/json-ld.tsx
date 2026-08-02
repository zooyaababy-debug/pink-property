/** Renders a schema.org JSON-LD block. Server-safe. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // Schema payloads are built server-side from our own typed data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
