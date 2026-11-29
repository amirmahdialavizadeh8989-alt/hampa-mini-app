export async function onRequestPost(context) {
  try {
    const { message } = await context.request.json();

    if (!message || typeof message !== "string") {
      return Response.json({ error: "پیام معتبر نیست." }, { status: 400 });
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
        ]
      }
    );

    return Response.json({
      reply: result.response || "پاسخی دریافت نشد."
    });
  } catch (error) {
    return Response.json(
      { error: "ارتباط با دستیار برقرار نشد." },
      { status: 500 }
    );
  }
}
