/* Una fuente importada con `?url` es su dirección. Ver next.config.ts. */
declare module "*.woff2?url" {
  const url: string;
  export default url;
}
