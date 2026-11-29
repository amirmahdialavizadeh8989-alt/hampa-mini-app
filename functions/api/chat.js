export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const message = body?.message;

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return Response.json(
        { error: "لطفاً پیام معتبری وارد کنید." },
        { status: 400 }
      );
    }

    if (!context.env.AI) {
      return Response.json(
        { error: "اتصال هوش مصنوعی برقرار نیست." },
        { status: 500 }
      );
    }

    const result = await context.env.AI.run(
      "@cf/zai-org/glm-4.7-flash",
      {
        messages: [
          {
            role: "system",
            content:
              "تو دستیار هوشمند حمپا هستی. " +
              "به فارسی روان، دقیق، محترمانه و کاربردی پاسخ بده. " +
              "در موضوعات خبری میان واقعیت و تحلیل تفاوت بگذار. " +
              "اطلاعات نامطمئن را قطعی بیان نکن. " +
              "پاسخ را مستقیم و بدون نمایش فرایند استدلال ارائه کن."
          },
          {
            role: "user",
            content: message.trim()
          }
        ],

        max_tokens: 1024,

        chat_template_kwargs: {
          enable_thinking: false
        }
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
          error: "مدل پاسخ متنی تولید نکرد.",
          finish_reason:
            result?.choices?.[0]?.finish_reason || null,
          debug: Object.keys(result || {})
        },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      reply: reply.trim()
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
