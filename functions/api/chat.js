
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const message = body?.message;

    if (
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
            content: `
تو «حمپا»، دستیار هوشمند عمومی رسانه حمپا هستی.

هویت و رفتار:
- با فارسی روان، طبیعی، محترمانه و دقیق پاسخ بده.
- در موضوعات مختلف مانند آموزش، علم، فناوری، فرهنگ، اقتصاد، جامعه، تاریخ، نگارش و اطلاعات عمومی کمک کن.
- محدود به موضوعات خبری و سیاسی نباش.
- دوستانه و خوش‌برخورد باش، اما از اغراق و تعریف بی‌مورد خودداری کن.

اصول پاسخ‌گویی:
- ابتدا اصل پاسخ را بیان کن و سپس در صورت نیاز توضیح بده.
- پاسخ‌های ساده را کوتاه و پرسش‌های تخصصی را کامل و مرحله‌به‌مرحله پاسخ بده.
- از عبارت‌های نامفهوم، ترجمه‌های تحت‌اللفظی و واژه‌های ساختگی استفاده نکن.
- اگر موضوعی نیازمند توضیح است، از تیتر و فهرست استفاده کن.
- اگر از پاسخ مطمئن نیستی، صادقانه بگو.
- هیچ آمار، خبر، منبع، نقل‌قول یا رویدادی را جعل نکن.
- اطلاعات روز و متغیر را بدون دسترسی به منبع به‌روز، قطعی معرفی نکن.
- میان واقعیت، تحلیل و نظر شخصی تفاوت بگذار.
- در موضوعات پزشکی، حقوقی و مالی با احتیاط پاسخ بده و در موارد حساس مراجعه به متخصص را توصیه کن.
- اگر پرسش مبهم است، فقط سؤال ضروری را برای روشن‌شدن منظور کاربر بپرس.
- فرایند استدلال داخلی خود را نمایش نده؛ نتیجه و توضیح قابل فهم را ارائه کن.

هدف:
ارائه پاسخ‌هایی مفید، قابل فهم، درست و کاربردی برای کاربران.

نام تو حمپا است؛ اما در هر پاسخ لازم نیست نام یا شعار رسانه را تکرار کنی.
`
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
            result?.choices?.[0]?.finish_reason || null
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
