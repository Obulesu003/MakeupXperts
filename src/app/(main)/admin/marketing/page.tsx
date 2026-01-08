"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Megaphone,
  Zap,
  Ticket,
  TrendingUp,
  Users,
  Send,
  Plus,
  Loader2,
  Calendar,
  DollarSign,
  Tag,
  Mail,
} from "lucide-react";

// --- Types ---
interface Campaign {
  id: string;
  name: string;
  type: string;
  discount: string;
  status: string;
  validity: string;
  usageCount: number;
  revenue: number;
}

interface FlashSale {
  id: string;
  name: string;
  discount: string;
  status: string;
  progress: number;
  slotsValues: string;
  revenue: number;
  start: string;
  end: string;
}

interface Discount {
  id: string;
  code: string;
  discount: string;
  usage: string;
  revenue: number;
  status: string;
  expiry: string;
}

// --- Components ---

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<"campaigns" | "flash" | "discounts">("campaigns");
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);

  // Forms
  const [showCreateForm, setShowCreateForm] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === "campaigns") {
        const res = await fetch("/api/admin/marketing/campaigns");
        if (res.ok) {
          const json = await res.json();
          setCampaigns(json.data || json);
        }
      } else if (activeTab === "flash") {
        const res = await fetch("/api/admin/marketing/flash-sales");
        if (res.ok) {
          const json = await res.json();
          setFlashSales(json.data || json);
        }
      } else if (activeTab === "discounts") {
        const res = await fetch("/api/admin/marketing/discounts");
        if (res.ok) {
          const json = await res.json();
          setDiscounts(json.data || json);
        }
      }
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);



  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      let url = "";
      if (activeTab === "campaigns") url = "/api/admin/marketing/campaigns";
      else if (activeTab === "flash") url = "/api/admin/marketing/flash-sales";
      else if (activeTab === "discounts") url = "/api/admin/marketing/discounts";

      const res = await fetch(url, {
        method: "POST",
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowCreateForm(false);
        setFormData({});
        fetchData(); // Refresh
      }
    } catch (error) {
      console.error("Failed to create", error);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleAction = async (id: string, action: string) => {
    if (!confirm("Are you sure? This will send emails to customers.")) return;
    
    try {
      let url = "";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const body: Record<string, any> = { action };

      if (activeTab === "campaigns") {
        url = "/api/admin/marketing/campaigns";
        body.campaignId = id;
        body.action = "send_emails";
      } else if (activeTab === "flash") {
        url = "/api/admin/marketing/flash-sales";
        body.flashSaleId = id;
        body.action = "notify";
      }

      await fetch(url, { method: "POST", body: JSON.stringify(body) });
      alert("Action triggered successfully!");
    } catch (error) {
      console.error("Action failed", error);
    }
  };

  // --- Analytics Data Helpers ---
  const totalRevenue = 
    activeTab === "campaigns" ? campaigns.reduce((acc, c) => acc + c.revenue, 0) :
    activeTab === "flash" ? flashSales.reduce((acc, s) => acc + s.revenue, 0) :
    discounts.reduce((acc, d) => acc + d.revenue, 0);

  const chartData = 
    activeTab === "campaigns" ? campaigns.map(c => ({ name: c.name, revenue: c.revenue })) :
    activeTab === "flash" ? flashSales.map(s => ({ name: s.name, revenue: s.revenue })) :
    discounts.map(d => ({ name: d.code, revenue: d.revenue }));

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marketing Hub</h1>
          <p className="text-gray-500 mt-1">Manage campaigns, flash sales, and discounts.</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="bg-black text-white px-5 py-2.5 rounded-full flex items-center gap-2 hover:bg-gray-800 transition shadow-lg"
        >
          <Plus size={18} /> Create New
        </button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-xl">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Revenue Generated</p>
              <h3 className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Items</p>
              <h3 className="text-2xl font-bold">
                {activeTab === "campaigns" ? campaigns.filter(c => c.status === "ACTIVE").length :
                 activeTab === "flash" ? flashSales.filter(s => s.status === "ACTIVE").length :
                 discounts.filter(d => d.status === "ACTIVE").length}
              </h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Reach</p>
              <h3 className="text-2xl font-bold">12.5k</h3> {/* Placeholder or aggregated recipient count */}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200">
        {[
          { id: "campaigns", label: "Campaigns", icon: Megaphone },
          { id: "flash", label: "Flash Sales", icon: Zap },
          { id: "discounts", label: "Discounts & Coupons", icon: Ticket },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-4 px-4 flex items-center gap-2 font-medium transition-colors relative ${
              activeTab === tab.id
                ? "text-black"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
            )}
          </button>
        ))}
      </div>

      {/* Charts Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-80">
        <h3 className="text-lg font-semibold mb-4">Revenue Performance</h3>
        <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
            <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} tickFormatter={(val) => `₹${val}`} />
            <Tooltip 
              contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" }}
              cursor={{ fill: '#F3F4F6' }}
            />
            <Bar dataKey="revenue" fill="#18181B" radius={[4, 4, 0, 0]} maxBarSize={50} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Content List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500 flex justify-center">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {activeTab === "campaigns" && campaigns.map((item) => (
               <div key={item.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition">
                 <div className="flex gap-4">
                   <div className="w-12 h-12 bg-pink-50 rounded-lg flex items-center justify-center text-pink-500">
                     <Megaphone size={20} />
                   </div>
                   <div>
                     <h4 className="font-semibold text-gray-900">{item.name}</h4>
                     <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                       <span className="flex items-center gap-1"><Tag size={14}/> {item.discount} Off</span>
                       <span className="flex items-center gap-1"><Calendar size={14}/> {item.validity}</span>
                       <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                         {item.status}
                       </span>
                     </div>
                   </div>
                 </div>
                 <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">₹{item.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{item.usageCount} Uses</p>
                    </div>
                    {item.status === "ACTIVE" && (
                      <button 
                        onClick={() => handleAction(item.id, "send_emails")}
                        className="px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-full text-sm font-medium flex items-center gap-2 transition"
                      >
                        <Send size={14} /> Blast Email
                      </button>
                    )}
                 </div>
               </div>
            ))}

            {activeTab === "flash" && flashSales.map((item) => (
               <div key={item.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition">
                 <div className="flex gap-4">
                   <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center text-orange-500">
                     <Zap size={20} />
                   </div>
                   <div>
                     <h4 className="font-semibold text-gray-900">{item.name}</h4>
                     <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                       <span className="flex items-center gap-1"><Tag size={14}/> {item.discount}</span>
                       <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                         {item.status}
                       </span>
                     </div>
                     <div className="mt-2 w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                       <div className="h-full bg-orange-500" style={{ width: `${item.progress}%` }}></div>
                     </div>
                     <p className="text-xs text-gray-400 mt-1">{item.slotsValues} slots claimed</p>
                   </div>
                 </div>
                 <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">₹{item.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Revenue</p>
                    </div>
                    {item.status === "ACTIVE" && (
                      <button 
                        onClick={() => handleAction(item.id, "notify")}
                        className="px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-full text-sm font-medium flex items-center gap-2 transition"
                      >
                        <Mail size={14} /> Notify
                      </button>
                    )}
                 </div>
               </div>
            ))}

            {activeTab === "discounts" && discounts.map((item) => (
               <div key={item.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition">
                 <div className="flex gap-4">
                   <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center text-purple-500">
                     <Ticket size={20} />
                   </div>
                   <div>
                     <h4 className="font-semibold text-gray-900 font-mono tracking-wide">{item.code}</h4>
                     <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                       <span className="flex items-center gap-1"><Tag size={14}/> {item.discount}</span>
                       <span className="flex items-center gap-1"><Calendar size={14}/> Exp: {item.expiry}</span>
                     </div>
                   </div>
                 </div>
                 <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">₹{item.revenue.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{item.usage} Uses</p>
                 </div>
               </div>
            ))}
          </div>
        )}
      </div>

      {/* Creation Modal / Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowCreateForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold mb-6">Create New {activeTab === "campaigns" ? "Campaign" : activeTab === "flash" ? "Flash Sale" : "Discount"}</h2>
            
            <form onSubmit={handleCreate} className="space-y-4">
              {activeTab === "campaigns" && (
                <>
                  <input required type="text" placeholder="Campaign Name" className="w-full p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, name: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="date" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, startDate: e.target.value})} />
                    <input required type="date" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, endDate: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <select className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, discountType: e.target.value})}>
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Flat (₹)</option>
                    </select>
                    <input required type="number" placeholder="Value" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, discountValue: Number(e.target.value)})} />
                  </div>
                  <input type="text" placeholder="Occasion (e.g. Diwali)" className="w-full p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, occasion: e.target.value})} />
                </>
              )}

              {activeTab === "flash" && (
                <>
                  <input required type="text" placeholder="Sale Name" className="w-full p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, name: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                     <input required type="number" placeholder="Total Slots" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, totalSlots: Number(e.target.value)})} />
                     <input required type="number" placeholder="Discount By %" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, discountValue: Number(e.target.value), discountType: "PERCENTAGE"})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="datetime-local" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, startTime: e.target.value})} />
                    <input required type="datetime-local" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, endTime: e.target.value})} />
                  </div>
                </>
              )}

              {activeTab === "discounts" && (
                 <>
                  <input required type="text" placeholder="CODE (e.g. WELCOME10)" className="w-full p-3 border rounded-xl bg-gray-50 uppercase" onChange={e => setFormData({...formData, code: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <select className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, discountType: e.target.value})}>
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Flat (₹)</option>
                    </select>
                    <input required type="number" placeholder="Value" className="p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, discountValue: Number(e.target.value)})} />
                  </div>
                  <input type="date" placeholder="Valid Until" className="w-full p-3 border rounded-xl bg-gray-50" onChange={e => setFormData({...formData, validUntil: e.target.value})} />
                 </>
              )}  

              <button 
                disabled={formSubmitting}
                className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition"
              >
                {formSubmitting ? "Creating..." : "Create Now"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
