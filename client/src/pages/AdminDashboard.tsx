import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Edit2, Trash2, Plus, Search, BarChart3, FileText, Settings } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import type { FAQ } from "@shared/types";

type TabType = "browse" | "analytics";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    category: "General",
    keywords: "",
  });

  const faqListQuery = trpc.faq.list.useQuery();
  const createMutation = trpc.faq.create.useMutation();
  const updateMutation = trpc.faq.update.useMutation();
  const deleteMutation = trpc.faq.delete.useMutation();
  const statsQuery = trpc.faq.stats.useQuery();

  const faqs = faqListQuery.data || [];
  const filteredFAQs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateFAQ = async () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createMutation.mutateAsync({
        question: formData.question,
        answer: formData.answer,
        category: formData.category,
        keywords: formData.keywords,
      });

      toast.success("FAQ created successfully");
      setFormData({ question: "", answer: "", category: "General", keywords: "" });
      setIsCreateDialogOpen(false);
      faqListQuery.refetch();
    } catch (error) {
      toast.error("Failed to create FAQ");
    }
  };

  const handleUpdateFAQ = async () => {
    if (!selectedFAQ) return;
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: selectedFAQ.id,
        question: formData.question,
        answer: formData.answer,
        category: formData.category,
        keywords: formData.keywords,
      });

      toast.success("FAQ updated successfully");
      setIsEditDialogOpen(false);
      setSelectedFAQ(null);
      setFormData({ question: "", answer: "", category: "General", keywords: "" });
      faqListQuery.refetch();
    } catch (error) {
      toast.error("Failed to update FAQ");
    }
  };

  const handleDeleteFAQ = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("FAQ deleted successfully");
      faqListQuery.refetch();
    } catch (error) {
      toast.error("Failed to delete FAQ");
    }
  };

  const openEditDialog = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      keywords: faq.keywords || "",
    });
    setIsEditDialogOpen(true);
  };

  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Admin Panel</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Manage FAQs</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab("browse")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "browse"
                ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="font-medium">Browse FAQs</span>
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "analytics"
                ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Analytics</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <Button variant="outline" className="w-full gap-2 justify-center">
            <Settings className="w-4 h-4" />
            Settings
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "browse" ? (
          <>
            {/* Header */}
            <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    FAQ Management
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    {faqs.length} FAQs in database
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setFormData({ question: "", answer: "", category: "General", keywords: "" });
                    setSelectedFAQ(null);
                    setIsCreateDialogOpen(true);
                  }}
                  className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  Add FAQ
                </Button>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Search FAQs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-lg border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 focus:ring-0"
                />
              </div>
            </div>

            {/* FAQ List */}
            <div className="flex-1 overflow-y-auto p-6">
              {filteredFAQs.length === 0 ? (
                <Card className="p-12 text-center border-2 border-dashed border-slate-300 dark:border-slate-700">
                  <p className="text-slate-600 dark:text-slate-400 text-lg">
                    {searchQuery ? "No FAQs match your search" : "No FAQs yet. Create one to get started!"}
                  </p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredFAQs.map((faq) => (
                    <Card
                      key={faq.id}
                      className="p-6 hover:shadow-lg transition-shadow border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white break-words">
                              {faq.question}
                            </h3>
                            <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full whitespace-nowrap">
                              {faq.category}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 mb-2">
                            {faq.answer}
                          </p>
                          {faq.keywords && (
                            <p className="text-xs text-slate-500 dark:text-slate-500 mb-2">
                              <span className="font-semibold">Keywords:</span> {faq.keywords}
                            </p>
                          )}
                          <p className="text-xs text-slate-500 dark:text-slate-500">
                            Created {format(new Date(faq.createdAt), "MMM dd, yyyy HH:mm")}
                          </p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(faq)}
                            className="gap-1"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteFAQ(faq.id)}
                            className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Analytics Tab */
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Analytics</h1>

              {/* Stats Grid */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    Total FAQs
                  </p>
                  <p className="text-3xl font-bold text-blue-900 dark:text-blue-100 mt-2">
                    {statsQuery.data?.totalFAQs || 0}
                  </p>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
                  <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                    Total Queries
                  </p>
                  <p className="text-3xl font-bold text-purple-900 dark:text-purple-100 mt-2">
                    {statsQuery.data?.totalMessages || 0}
                  </p>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
                  <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                    Categories
                  </p>
                  <p className="text-3xl font-bold text-green-900 dark:text-green-100 mt-2">
                    {categories.length}
                  </p>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
                  <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                    Avg. Confidence
                  </p>
                  <p className="text-3xl font-bold text-orange-900 dark:text-orange-100 mt-2">
                    85%
                  </p>
                </Card>
              </div>

              {/* Category Breakdown */}
              <Card className="p-6 border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  FAQs by Category
                </h2>
                <div className="space-y-3">
                  {categories.map((category) => {
                    const count = faqs.filter((f) => f.category === category).length;
                    const percentage = Math.round((count / faqs.length) * 100);
                    return (
                      <div key={category}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {category}
                          </span>
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Create FAQ Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New FAQ</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Question *
              </label>
              <Input
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                placeholder="Enter the FAQ question..."
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Answer *
              </label>
              <Textarea
                value={formData.answer}
                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                placeholder="Enter the FAQ answer..."
                rows={6}
                className="rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Category
                </label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., General, AI, ML"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Keywords
                </label>
                <Input
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="Comma-separated keywords"
                  className="rounded-lg"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateFAQ}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                Create FAQ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit FAQ Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit FAQ</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Question *
              </label>
              <Input
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                placeholder="Enter the FAQ question..."
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Answer *
              </label>
              <Textarea
                value={formData.answer}
                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                placeholder="Enter the FAQ answer..."
                rows={6}
                className="rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Category
                </label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., General, AI, ML"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Keywords
                </label>
                <Input
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="Comma-separated keywords"
                  className="rounded-lg"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateFAQ}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                Update FAQ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
