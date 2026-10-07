import Link from "next/link";

interface DeviceBreadcrumbProps {
  deviceId: string;
  deviceName?: string;
  currentPage?: string;
}

export function DeviceBreadcrumb({
  deviceId,
  deviceName,
  currentPage,
}: DeviceBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-2 text-xs text-[#6b6b6b] font-mono mb-1">
      <Link href="/devices" className="hover:text-black transition-colors">
        Devices
      </Link>
      <span>/</span>
      {currentPage ? (
        <>
          <Link href={`/devices/${deviceId}`} className="hover:text-black transition-colors">
            {deviceName ?? deviceId}
          </Link>
          <span>/</span>
          <span className="text-black font-bold">{currentPage}</span>
        </>
      ) : (
        <span className="text-black font-bold">{deviceName ?? deviceId}</span>
      )}
    </nav>
  );
}

const TABS = [
  { label: "Overview", href: "" },
  { label: "Datastreams", href: "/datastreams" },
  { label: "Telemetry", href: "/telemetry" },
  { label: "Commands", href: "/commands" },
] as const;

type DeviceTabLabel = (typeof TABS)[number]["label"];

interface DeviceSubNavProps {
  deviceId: string;
  activeTab: DeviceTabLabel;
}

export function DeviceSubNav({ deviceId, activeTab }: DeviceSubNavProps) {
  return (
    <div className="flex border-b-2 border-black">
      {TABS.map((tab) => {
        const isActive = tab.label === activeTab;
        return (
          <Link
            key={tab.label}
            href={`/devices/${deviceId}${tab.href}`}
            className={`px-5 py-3 text-xs font-bold uppercase tracking-widest border-r-2 border-black transition-all ${
              isActive
                ? "bg-[#f5c400] text-black"
                : "bg-white text-[#6b6b6b] hover:bg-[#f9f9f9] hover:text-black"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
