Deno.serve(async (req) => {
  return Response.json({ url: req.url });
});