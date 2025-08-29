import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  CircularProgress,
  Chip,
  Alert,
} from "@mui/material";
import {
  Close as CloseIcon,
  AutoAwesome as AIIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import AIPromptDialog from "./AIPromptDialog";
import { createEmail } from "../api/emails";

export default function ComposeEmailDialog({ open, onClose, onEmailSaved }) {
  const [formData, setFormData] = useState({
    to: "",
    cc: "",
    bcc: "",
    subject: "",
    body: "",
  });
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
    if (error) setError("");
  };

  const handleSave = async () => {
    if (!formData.to.trim()) {
      setError("Please enter a recipient email address");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const savedEmail = await createEmail(formData);
      onEmailSaved(savedEmail);
      handleClose();
    } catch (error) {
      setError("Failed to save email. Please try again.");
      console.error("Save error:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFormData({
      to: "",
      cc: "",
      bcc: "",
      subject: "",
      body: "",
    });
    setError("");
    onClose();
  };

  const handleAIContentGenerated = (content) => {
    setFormData((prev) => ({
      ...prev,
      subject: content.subject || prev.subject,
      body: content.body || prev.body,
    }));
    setAiPromptOpen(false);
  };

  const isFormValid = formData.to.trim().length > 0;

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { height: "80vh" },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 1,
          }}
        >
          New Message
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button
              startIcon={<AIIcon />}
              variant="outlined"
              size="small"
              onClick={() => setAiPromptOpen(true)}
              sx={{
                borderColor: "#9c27b0",
                color: "#9c27b0",
                "&:hover": {
                  borderColor: "#7b1fa2",
                  backgroundColor: "rgba(156, 39, 176, 0.04)",
                },
              }}
            >
              AI ✨
            </Button>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {error}
            </Alert>
          )}

          <TextField
            label="To"
            required
            fullWidth
            value={formData.to}
            onChange={handleChange("to")}
            placeholder="recipient@example.com"
            error={error && !formData.to.trim()}
          />

          <TextField
            label="CC"
            fullWidth
            value={formData.cc}
            onChange={handleChange("cc")}
            placeholder="cc@example.com"
          />

          <TextField
            label="BCC"
            fullWidth
            value={formData.bcc}
            onChange={handleChange("bcc")}
            placeholder="bcc@example.com"
          />

          <TextField
            label="Subject"
            fullWidth
            value={formData.subject}
            onChange={handleChange("subject")}
            placeholder="Email subject"
          />

          <TextField
            label="Body"
            fullWidth
            multiline
            rows={12}
            value={formData.body}
            onChange={handleChange("body")}
            placeholder="Write your message here..."
            sx={{ flexGrow: 1 }}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={16} /> : <SendIcon />}
            onClick={handleSave}
            disabled={!isFormValid || saving}
          >
            {saving ? "Saving..." : "Send"}
          </Button>
        </DialogActions>
      </Dialog>

      <AIPromptDialog
        open={aiPromptOpen}
        onClose={() => setAiPromptOpen(false)}
        onContentGenerated={handleAIContentGenerated}
      />
    </>
  );
}

