export default function AdminSettingsPage() {
  return (
    <div className="w-full">
      <h1 className="font-display text-4xl text-ink">Settings</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Delivery rules, integrations preview
      </p>

      <section className="mt-8 border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Delivery</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Min order (₹)
            <input className="input-field mt-1" defaultValue="99" />
          </label>
          <label className="text-sm">
            Delivery fee (₹)
            <input className="input-field mt-1" defaultValue="30" />
          </label>
          <label className="text-sm sm:col-span-2">
            Service areas
            <input
              className="input-field mt-1"
              defaultValue="Indore — North, Central, South"
            />
          </label>
        </div>
      </section>

      <section className="mt-6 border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Integrations</h2>
        <ul className="mt-4 space-y-4 text-sm">
          {[
            { name: "Razorpay", detail: "Payments + webhooks", status: "UI only" },
            { name: "Brevo", detail: "OTP + transactional mail", status: "UI only" },
            { name: "Cloudinary", detail: "Product & proof media", status: "UI only" },
            {
              name: "Telegram bot",
              detail: "Admin activity notifications",
              status: "Preview chat below",
            },
          ].map((item) => (
            <li
              key={item.name}
              className="flex items-start justify-between gap-4 border-b border-line pb-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-ink-muted">{item.detail}</p>
              </div>
              <span className="status-pill shrink-0">{item.status}</span>
            </li>
          ))}
        </ul>
        <label className="mt-4 block text-sm">
          Telegram chat ID
          <input className="input-field mt-1" placeholder="-100xxxxxxxxxx" />
        </label>
        <button type="button" className="btn btn-primary mt-4">
          Save settings
        </button>
      </section>
    </div>
  );
}
