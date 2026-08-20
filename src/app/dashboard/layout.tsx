import Sidebar from "@/components/Sidebar/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950">
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Main Content Area on the right */}
      <main className="flex-1 overflow-y-auto bg-zinc-950">
        <div className="mx-auto max-w-7xl p-6 md:p-8 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
