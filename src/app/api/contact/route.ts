import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/gmailEmail";

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, subject, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1. Send Notification to Admin/Support
    const adminEmail = process.env.GMAIL_USER || "support@makeupxpert.in";
    const adminSubject = `New Contact Inquiry: ${subject}`;
    const adminHtml = `
      <h1>New Contact Message</h1>
      <p><strong>From:</strong> ${name} (${email})</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <hr />
      <p><strong>Message:</strong></p>
      <p style="white-space: pre-wrap;">${message}</p>
    `;

    await sendEmail({
      to: adminEmail,
      subject: adminSubject,
      html: adminHtml,
    });

    // 2. Send Auto-Reply to User
    const userSubject = `We received your message: ${subject}`;
    const userHtml = `
      <h1>Hi ${name},</h1>
      <p>Thanks for reaching out to Makeup Xpert. We have received your message and will get back to you shortly.</p>
      <p><strong>Your Message:</strong></p>
      <blockquote style="background: #f4f4f5; padding: 10px; border-left: 4px solid #e94560;">${message}</blockquote>
      <p>Best Regards,<br/>Makeup Xpert Team</p>
    `;

    await sendEmail({
      to: email,
      subject: userSubject,
      html: userHtml,
    });

    return NextResponse.json({ success: true, message: "Message sent successfully" });
  } catch (error: any) {
    console.error("Contact API Error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
