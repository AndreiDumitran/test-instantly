import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
} from "@mui/material";
import { AutoAwesome as AIIcon } from "@mui/icons-material";
import { generateEmailContent } from "../api/ai";

export default function AIPromptDialog({ open, onClose, onContentGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a description for your email");
      return;
    }

    setGenerating(true);
    setError("");

    try {
      const content = await generateEmailContent(prompt);
      onContentGenerated(content);
      setPrompt("");
    } catch (error) {
      console.error("AI generation error:", error);
      setError("Failed to generate email content. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleClose = () => {
    setPrompt("");
    setError("");
    onClose();
  };

  const suggestedPrompts = [
    "Follow up on our meeting",
    "Introduce our new product to potential customers",
    "Check in with client about project status",
    "Sales outreach for software services",
  ];

  const handleSuggestedPrompt = (suggestion) => {
    setPrompt(suggestion);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          pb: 1,
        }}
      >
        <AIIcon sx={{ color: "#9c27b0" }} />
        AI Email Assistant
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary" paragraph>
          Describe what your email should be about. Our AI will automatically
          choose the best assistant (sales or follow-up) and generate both
          subject and body for you.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          label="Email Description"
          multiline
          rows={4}
          fullWidth
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Follow up on our product demo meeting last week..."
          disabled={generating}
          sx={{ mb: 2 }}
        />

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Quick suggestions:
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {suggestedPrompts.map((suggestion) => (
              <Chip
                key={suggestion}
                label={suggestion}
                variant="outlined"
                size="small"
                onClick={() => handleSuggestedPrompt(suggestion)}
                disabled={generating}
                sx={{
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: "rgba(156, 39, 176, 0.04)",
                  },
                }}
              />
            ))}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={generating}>
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={generating ? <CircularProgress size={16} /> : <AIIcon />}
          onClick={handleGenerate}
          disabled={!prompt.trim() || generating}
          sx={{
            backgroundColor: "#9c27b0",
            "&:hover": {
              backgroundColor: "#7b1fa2",
            },
          }}
        >
          {generating ? "Generating..." : "Generate Email"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

