import Sidebar from "@/components/Sidebar";
import SearchBar from "@/components/SearchBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="app__body">
        <div className="app__topbar">
          <SearchBar />
        </div>
        <main className="app__main">{children}</main>
      </div>
    </div>
  );
}