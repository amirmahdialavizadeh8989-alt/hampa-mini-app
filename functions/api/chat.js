export async function onRequestPost(context) {
  try {
    const { message } = await context.request.json();

    if (!message || typeof message !== "string") {
      return Response.json(
        { error: "پیام معتبر نیست." },
        { status: 400 }
      );
    }

    const result = await context.env.AI.run(
      "@cf/zai-org/glm-4.7-flash",
      {
        messages: [
          {
            role: "system",
            content: "تو دستیار هوشمند حمپا هستی. به فارسی روان، دقیق و محترمانه پاسخ بده."
          },
          { role: "user", content: message }
        ],
        max_tokens: 512
      }
    );

    const reply =
      result?.response ||
      result?.choices?.[0]?.message?.content ||
      result?.output_text ||
      result?.text;

    if (!reply) {
      return Response.json({
        error: "خروجی مدل خالی است.",
        debug: Object.keys(result || {})
      }, { status: 502 });
    }

    return Response.json({ reply });

  } catch (error) {
    return Response.json({
      error: String(error?.message || error)
    }, { status: 500 });
  }
}
