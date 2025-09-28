import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Edit, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const AdminTasks = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    task_type: "TG",
    channel_link: "",
    channel_username: "",
    channel_id: "",
    facebook_link: "",
    website_link: "",
    other_link: "",
    reward_amount: ""
  });
  const { toast } = useToast();

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    setTasks(data || []);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      task_type: "TG",
      channel_link: "",
      channel_username: "",
      channel_id: "",
      facebook_link: "",
      website_link: "",
      other_link: "",
      reward_amount: ""
    });
    setEditingTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const taskData = {
        ...formData,
        reward_amount: parseFloat(formData.reward_amount)
      };

      if (editingTask) {
        const { error } = await supabase
          .from('tasks')
          .update(taskData)
          .eq('id', editingTask.id);

        if (error) throw error;

        toast({
          title: "Task Updated",
          description: "Task has been successfully updated"
        });
      } else {
        const { error } = await supabase
          .from('tasks')
          .insert(taskData);

        if (error) throw error;

        toast({
          title: "Task Created",
          description: "New task has been successfully created"
        });
      }

      setIsDialogOpen(false);
      resetForm();
      loadTasks();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save task",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (task) => {
    setFormData(task);
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;

      toast({
        title: "Task Deleted",
        description: "Task has been successfully deleted"
      });

      loadTasks();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive"
      });
    }
  };

  const renderTaskFields = () => {
    switch (formData.task_type) {
      case 'TG':
        return (
          <>
            <div>
              <Label htmlFor="channel_link">Telegram Channel Link</Label>
              <Input
                id="channel_link"
                value={formData.channel_link}
                onChange={(e) => setFormData({ ...formData, channel_link: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label htmlFor="channel_username">Channel Username</Label>
              <Input
                id="channel_username"
                value={formData.channel_username}
                onChange={(e) => setFormData({ ...formData, channel_username: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label htmlFor="channel_id">Channel ID</Label>
              <Input
                id="channel_id"
                value={formData.channel_id}
                onChange={(e) => setFormData({ ...formData, channel_id: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
          </>
        );
      case 'FB':
        return (
          <div>
            <Label htmlFor="facebook_link">Facebook Link</Label>
            <Input
              id="facebook_link"
              value={formData.facebook_link}
              onChange={(e) => setFormData({ ...formData, facebook_link: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        );
      case 'WEB':
        return (
          <div>
            <Label htmlFor="website_link">Website Link</Label>
            <Input
              id="website_link"
              value={formData.website_link}
              onChange={(e) => setFormData({ ...formData, website_link: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        );
      case 'TT':
        return (
          <div>
            <Label htmlFor="other_link">Other Link</Label>
            <Input
              id="other_link"
              value={formData.other_link}
              onChange={(e) => setFormData({ ...formData, other_link: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="bg-black border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin")}
              className="text-white hover:bg-gray-700"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Task Management</h1>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700" onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="task_type">Task Type</Label>
                  <Select
                    value={formData.task_type}
                    onValueChange={(value) => setFormData({ ...formData, task_type: value })}
                  >
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      <SelectItem value="TG">Telegram (TG)</SelectItem>
                      <SelectItem value="FB">Facebook (FB)</SelectItem>
                      <SelectItem value="WEB">Website (WEB)</SelectItem>
                      <SelectItem value="TT">Other (TT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {renderTaskFields()}

                <div>
                  <Label htmlFor="reward_amount">Reward Amount (Points)</Label>
                  <Input
                    id="reward_amount"
                    type="number"
                    value={formData.reward_amount}
                    onChange={(e) => setFormData({ ...formData, reward_amount: e.target.value })}
                    required
                    min="1"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="flex-1 border-gray-600 text-white hover:bg-gray-700"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {tasks.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700 p-6">
            <p className="text-center text-gray-300">No tasks created yet</p>
          </Card>
        ) : (
          tasks.map((task) => (
            <Card key={task.id} className="bg-gray-800 border-gray-700 p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-white">{task.title}</h3>
                  <p className="text-sm text-gray-400">{task.description}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-xs bg-blue-600 px-2 py-1 rounded">{task.task_type}</span>
                    <span className="text-sm text-green-400">+{task.reward_amount} points</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(task)}
                    className="text-gray-400 hover:text-white hover:bg-gray-700"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(task.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="text-sm text-gray-400">
                <p>Created: {new Date(task.created_at).toLocaleDateString()}</p>
                {task.channel_link && <p>Channel: {task.channel_link}</p>}
                {task.facebook_link && <p>Facebook: {task.facebook_link}</p>}
                {task.website_link && <p>Website: {task.website_link}</p>}
                {task.other_link && <p>Other: {task.other_link}</p>}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};