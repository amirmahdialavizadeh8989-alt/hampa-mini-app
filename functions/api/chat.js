export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const message = body?.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "لطفاً یک پیام معتبر وارد کنید." },
        { status: 400 }
      );
    }

    if (!context.env.AI) {
      return Response.json(
        { error: "اتصال هوش مصنوعی (AI Binding) برقرار نیست." },
        { status: 500 }
      );
    }

    const result = await context.env.AI.run(
      "@cf/zai-org/glm-4.7-flash",
      {
        messages: [
          {
            role: "system",
            content: "تو دستیار هوشمند حمپا هستی. به زبان فارسی روان، دقیق، محترمانه و مستند پاسخ بده. در موضوعات خبری و سیاسی، میان واقعیت، تحلیل و گمانه‌زنی تفاوت بگذار. خبر یا منبعی را که از آن اطمینان نداری، قطعی بیان نکن. اگر اطلاعات کافی نداری، صادقانه اعلام کن."
          },
          {
            role: "user",
            content: message.trim()
          }
        ],
        max_tokens: 1024
      }
    );

    const reply =
      result?.response ||
      result?.choices?.[0]?.message?.content ||
      result?.output_text ||
      result?.text;

    if (!reply || typeof reply !== "string") {
      return Response.json(
        {
          error: "مدل هوش مصنوعی پاسخ متنی تولید نکرد.",
          debug: {
            resultType: typeof result,
            resultKeys: Object.keys(result || {})
          }
        },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      reply: reply
    });

  } catch (error) {
    return Response.json(
      {
        success: false,
        error: String(error?.message || error)
      },
      { status: 500 }
    );
  }
}
