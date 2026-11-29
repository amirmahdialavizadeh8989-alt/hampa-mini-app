
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const message = body?.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "پیام معتبر نیست." },
        { status: 400 }
      );
    }

    if (!context.env.AI) {
      return Response.json(
        { error: "اتصال AI برقرار نیست." },
        { status: 500 }
      );
    }

    const result = await context.env.AI.run(
      "@cf/zai-org/glm-4.7-flash",
      {
        messages: [
          {
            role: "system",
            content: "تو دستیار هوشمند حمپا هستی. فارسی روان، دقیق و محترمانه پاسخ بده."
          },
          {
            role: "user",
            content: message.trim()
          }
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
      return Response.json(
        {
          error: "خروجی خام مدل: " + JSON.stringify(result)
        },
        { status: 502 }
      );
    }

    return Response.json({ reply });

  } catch (error) {
    return Response.json(
      { error: String(error?.message || error) },
      { status: 500 }
    );
  }
}
