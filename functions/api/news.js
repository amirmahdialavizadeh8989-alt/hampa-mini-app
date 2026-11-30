
export async function onRequestGet() {
  try {
    const channel = "Hampa_network";
    const channelUrl = `https://eitaa.com/${channel}`;

    const response = await fetch(channelUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    if (!response.ok) {
      return Response.json(
        { error: "دریافت مطالب از کانال ایتا ناموفق بود." },
        { status: 502 }
      );
    }

    const posts = [];
    let currentPost = null;

    const rewriter = new HTMLRewriter()

      .on(".js-widget_message", {
        element(element) {
          const id = element.getAttribute("data-post");

          if (!id) {
            currentPost = null;
            return;
          }

          currentPost = {
            id,
            text: "",
            images: [],
            date: ""
          };

          posts.push(currentPost);
        }
      })

      .on(".js-message_text", {
        text(text) {
          if (currentPost) {
            currentPost.text += text.text;
          }
        }
      })

      .on(".js-widget_message img", {
        element(element) {
          if (!currentPost) return;

          const src = element.getAttribute("src");

          if (src && src.includes("/download_")) {
            const imageUrl = new URL(src, "https://eitaa.com").href;

            if (!currentPost.images.includes(imageUrl)) {
              currentPost.images.push(imageUrl);
            }
          }
        }
      })

      .on(".js-widget_message time", {
        element(element) {
          if (!currentPost) return;

          currentPost.date =
            element.getAttribute("datetime") ||
            "";
        }
      });

    await rewriter.transform(response).text();

    const cleanPosts = posts
      .filter(post => post.text.trim())
      .map(post => {
        const text = post.text.trim();

        const title =
          text.split("\n").find(line => line.trim()) ||
          "مطلب حمپا";

        return {
          id: post.id,
          title: title.slice(0, 120),
          text,
          date: post.date,
          image: post.images[0] || "",
          url: `https://eitaa.com/${post.id}`
        };
      });

    const analysis = cleanPosts.filter(post =>
      post.text.includes("#تحلیل_حمپا")
    );

    const news = cleanPosts.filter(post =>
      !post.text.includes("#تحلیل_حمپا")
    );

    return Response.json({
      success: true,
      channel: channel,
      news: news,
      analysis: analysis,
      items: news
    });

  } catch (error) {
    return Response.json(
      {
        success: false,
        error: String(error.message || error)
      },
      { status: 500 }
    );
  }
}
