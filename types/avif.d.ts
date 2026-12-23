/* Un AVIF importado con `?url` es su dirección. Ver next.config.ts. */
declare module "*.avif?url" {
  const url: string;
  export default url;
}
