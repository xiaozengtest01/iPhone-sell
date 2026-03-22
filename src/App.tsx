import { BrowserRouter as Router, Routes, Route, Link, useLocation, useParams } from "react-router-dom";
import { Home as HomeIcon, Smartphone, ShoppingBag, User, Search, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { path: "/", icon: HomeIcon, label: "首页" },
    { path: "/phones", icon: Smartphone, label: "手机" },
    { path: "/orders", icon: ShoppingBag, label: "订单" },
    { path: "/me", icon: User, label: "我的" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around py-2 pb-safe z-50 max-w-md mx-auto">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-red-500" : "text-gray-400"
            )}
          >
            <item.icon size={20} />
            <span className="text-[10px]">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

// --- Pages ---

const HomePage = () => {
  const [phones, setPhones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/phones")
      .then((res) => res.json())
      .then((data) => {
        setPhones(data);
        setLoading(false);
      });
  }, []);

  const brands = [
    { name: "苹果", icon: "🍎" },
    { name: "华为", icon: "🌸" },
    { name: "小米", icon: "📱" },
    { name: "OPPO", icon: "🟢" },
    { name: "VIVO", icon: "🔵" },
    { name: "全部", icon: "➕" },
  ];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white z-40 px-4 py-3 flex items-center gap-3">
        <div className="flex-1 bg-gray-100 rounded-full flex items-center px-4 py-2 gap-2 text-gray-400">
          <Search size={16} />
          <span className="text-sm">搜索你想要的手机</span>
        </div>
      </div>

      {/* Banner */}
      <div className="px-4 mt-2">
        <div className="h-32 bg-gradient-to-r from-red-500 to-orange-400 rounded-xl flex items-center justify-between px-6 text-white">
          <div>
            <h2 className="text-xl font-bold italic">转转手机馆</h2>
            <p className="text-xs opacity-90 mt-1">官方验机 · 顺丰包邮</p>
          </div>
          <div className="text-4xl">📱</div>
        </div>
      </div>

      {/* Brands */}
      <div className="grid grid-cols-6 gap-2 px-4 mt-6">
        {brands.map((brand) => (
          <div key={brand.name} className="flex flex-col items-center gap-1">
            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-xl">
              {brand.icon}
            </div>
            <span className="text-[10px] text-gray-600">{brand.name}</span>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="px-4 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">精选好货</h3>
          <span className="text-xs text-gray-400">更多好物 &gt;</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {phones.map((phone) => (
            <Link
              key={phone.id}
              to={`/detail/${phone.id}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
            >
              <img src={phone.image} alt={phone.name} className="w-full aspect-square object-cover" />
              <div className="p-3">
                <div className="flex items-center gap-1 mb-1">
                  <span className="bg-red-50 text-red-500 text-[10px] px-1 rounded whitespace-nowrap">{phone.condition}</span>
                  <h4 className="text-sm font-medium truncate flex-1">{phone.name}</h4>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-red-500 font-bold text-lg">¥{phone.price}</span>
                  <span className="text-gray-300 text-[10px] line-through">¥{phone.originalPrice}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {phone.tags.slice(0, 2).map((tag: string) => (
                    <span key={tag} className="text-[9px] text-gray-400 border border-gray-100 px-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

const DetailPage = () => {
  const { id } = useParams();
  const [phone, setPhone] = useState<any>(null);
  const [snatching, setSnatching] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/phones/${id}`)
      .then((res) => res.json())
      .then((data) => setPhone(data));
  }, [id]);

  const handleSnatch = async () => {
    setSnatching(true);
    setMsg(null);
    try {
      const res = await fetch("/api/snatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneId: phone.id }),
      });
      const data = await res.json();
      setMsg(data.message);
      
      // Auto hide toast
      setTimeout(() => setMsg(null), 2000);
    } catch (e) {
      setMsg("网络繁忙，请重试");
      setTimeout(() => setMsg(null), 2000);
    } finally {
      setSnatching(false);
    }
  };

  if (!phone) return <div className="p-10 text-center">加载中...</div>;

  return (
    <div className="pb-24 bg-gray-50 min-h-screen">
      <div className="sticky top-0 bg-white/80 backdrop-blur-md px-4 py-3 flex items-center gap-4 z-40">
        <Link to="/"><ChevronLeft size={24} /></Link>
        <span className="font-medium truncate">{phone.name}</span>
      </div>

      <img src={phone.image} alt={phone.name} className="w-full aspect-square object-cover bg-white" />

      <div className="bg-white px-4 py-6">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-red-500">¥{phone.price}</span>
          <span className="text-gray-400 line-through text-sm">原价 ¥{phone.originalPrice}</span>
        </div>
        <h1 className="text-xl font-bold mt-3">{phone.name}</h1>
        <div className="flex gap-2 mt-4">
          <span className="bg-orange-50 text-orange-600 text-xs px-2 py-1 rounded">{phone.condition}</span>
          <span className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">{phone.storage}</span>
          <span className="bg-gray-50 text-gray-600 text-xs px-2 py-1 rounded">{phone.color}</span>
        </div>
      </div>

      <div className="mt-2 bg-white px-4 py-4">
        <h3 className="font-bold mb-3">服务保障</h3>
        <div className="grid grid-cols-2 gap-y-3">
          {phone.tags.map((tag: string) => (
            <div key={tag} className="flex items-center gap-2 text-xs text-gray-600">
              <div className="w-1 h-1 bg-green-500 rounded-full" />
              {tag}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 bg-white px-4 py-4">
        <h3 className="font-bold mb-3">验机报告</h3>
        <div className="bg-green-50 rounded-lg p-4 flex items-center justify-between">
          <div>
            <p className="text-green-700 font-bold">官方深度验机</p>
            <p className="text-[10px] text-green-600 mt-1">32项检测 · 100%正品保障</p>
          </div>
          <div className="text-green-500 text-xs font-bold border border-green-200 px-2 py-1 rounded">查看报告</div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-4 z-50 max-w-md mx-auto">
        <div className="flex flex-col items-center text-gray-400">
          <Smartphone size={20} />
          <span className="text-[10px]">客服</span>
        </div>
        <button 
          onClick={handleSnatch}
          disabled={snatching || phone.stock <= 0}
          className={cn(
            "flex-1 py-3 rounded-full font-bold text-white transition-all active:scale-95",
            phone.stock > 0 ? "bg-gradient-to-r from-red-500 to-orange-500" : "bg-gray-300"
          )}
        >
          {snatching ? "抢购中..." : phone.stock > 0 ? "立即抢购" : "已抢光"}
        </button>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {msg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
            className="fixed top-1/2 left-1/2 bg-black/80 text-white px-6 py-3 rounded-xl z-[100] text-sm text-center min-w-[120px]"
          >
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrdersPage = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold mb-6">我的订单</h2>
    <div className="bg-white rounded-xl p-8 text-center border border-dashed border-gray-200">
      <ShoppingBag className="mx-auto text-gray-200 mb-2" size={48} />
      <p className="text-gray-400 text-sm">还没有相关订单哦</p>
      <Link to="/" className="inline-block mt-4 text-red-500 text-sm font-bold">去逛逛 &gt;</Link>
    </div>
  </div>
);

const MePage = () => (
  <div className="bg-gray-50 min-h-screen">
    <div className="bg-gradient-to-b from-red-500 to-red-400 h-32 px-6 pt-10 flex items-center gap-4">
      <div className="w-16 h-16 bg-white rounded-full border-2 border-white/50 overflow-hidden">
        <img src="https://picsum.photos/seed/user/100/100" alt="avatar" />
      </div>
      <div className="text-white">
        <h3 className="font-bold text-lg">转转用户_9527</h3>
        <p className="text-xs opacity-80">ID: 12345678</p>
      </div>
    </div>
    
    <div className="px-4 -mt-4">
      <div className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-4 gap-4 text-center">
        {[
          { label: "我买到的", count: 0 },
          { label: "我卖出的", count: 0 },
          { label: "我的收藏", count: 12 },
          { label: "浏览记录", count: 45 },
        ].map(item => (
          <div key={item.label}>
            <p className="font-bold text-lg">{item.count}</p>
            <p className="text-[10px] text-gray-400">{item.label}</p>
          </div>
        ))}
      </div>
    </div>

    <div className="px-4 mt-4 space-y-2">
      {[
        "我的红包", "验机报告", "地址管理", "联系客服", "关于转转"
      ].map(item => (
        <div key={item} className="bg-white p-4 rounded-xl flex items-center justify-between text-sm">
          <span>{item}</span>
          <span className="text-gray-300">&gt;</span>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  return (
    <Router>
      <div className="max-w-md mx-auto bg-white min-h-screen relative shadow-2xl overflow-x-hidden">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/detail/:id" element={<DetailPage />} />
          <Route path="/phones" element={<HomePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/me" element={<MePage />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}
