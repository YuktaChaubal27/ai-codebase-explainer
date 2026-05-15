import { useState } from "react";

export default function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [files, setFiles] = useState([]);
  const [openFolders, setOpenFolders] = useState({});
  const [analysis, setAnalysis] = useState(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [fileExplanation, setFileExplanation] = useState("");
  const [selectedFilePath, setSelectedFilePath] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!repoUrl.trim()) {
      setMessage("Please enter a GitHub repository URL.");
      return;
    }

    try {
      setLoading(true);
      setMessage("Analyzing repository...");
      setFiles([]);
      setAnalysis(null);
      setFileContent("");
      setFileExplanation("");
      setSelectedFilePath("");
      setSelectedFile("");

      const response = await fetch("http://localhost:5001/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ repoUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Failed to analyze repository.");
        return;
      }

      setFiles(data.files || []);
      setAnalysis(data.analysis || null);
      setOpenFolders({});
      setMessage("Repository analyzed successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Check Console and backend terminal.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = async (filePath, key) => {
    try {
      setSelectedFile(key);
      setSelectedFilePath(filePath);
      setFileLoading(true);
      setFileContent("");
      setFileExplanation("");

      const response = await fetch("http://localhost:5001/file-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ filePath }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFileContent("");
        setFileExplanation(data.error || "Failed to load file.");
        return;
      }

      setFileContent(data.content || "");
      setFileExplanation(data.explanation || "");
    } catch (error) {
      console.error(error);
      setFileExplanation("Failed to load file content.");
    } finally {
      setFileLoading(false);
    }
  };

  const features = [
    "Repository structure analysis",
    "AI-powered file explanations",
    "Tech stack detection",
    "Developer Q&A assistant",
  ];

  const renderFiles = (files, level = 0, parent = "") => {
    const sorted = [...files].sort((a, b) => {
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return sorted.map((file) => {
      const key = parent + "/" + file.name;

      return (
        <div key={key}>
          <div
            onClick={() => {
              if (file.type === "folder") {
                setOpenFolders((prev) => ({
                  ...prev,
                  [key]: !prev[key],
                }));
              } else {
                handleFileClick(file.path, key);
              }
            }}
            className={`flex items-center gap-2 text-sm py-1 px-2 cursor-pointer rounded ${
              selectedFile === key ? "bg-blue-600/30 text-blue-200" : "hover:bg-slate-800"
            }`}
            style={{ paddingLeft: `${level * 16 + 8}px` }}
          >
            {file.type === "folder" ? (openFolders[key] ? "📂" : "📁") : "📄"}
            <span>{file.name}</span>
          </div>

          {file.type === "folder" &&
            openFolders[key] &&
            file.children &&
            renderFiles(file.children, level + 1, key)}
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-10 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
            AI
          </div>
          <h1 className="text-xl font-semibold">Codebase Explainer</h1>
        </div>

        <button className="px-5 py-2 rounded-full bg-white text-slate-950 font-semibold hover:bg-slate-200">
          View Demo
        </button>
      </nav>

      <section className="px-10 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div>
          <p className="text-blue-400 font-semibold mb-4">
            AI Developer Productivity Tool
          </p>

          <h2 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Understand any GitHub repository in minutes.
          </h2>

          <p className="text-slate-400 text-lg mb-8 max-w-xl">
            Paste a GitHub repository link and instantly generate project
            summaries, file explanations, tech stack insights, and AI-powered
            answers about the codebase.
          </p>

          <div className="bg-white/10 border border-white/10 rounded-2xl p-3 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/user/repository"
              className="flex-1 px-5 py-4 rounded-xl bg-slate-900 border border-white/10 outline-none text-white placeholder:text-slate-500"
            />

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="px-7 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed font-semibold"
            >
              {loading ? "Analyzing..." : "Analyze Repo"}
            </button>
          </div>

          {message && (
            <div className="mt-4 text-sm text-slate-300 bg-slate-900 border border-white/10 rounded-xl p-4 max-w-2xl">
              {message}
            </div>
          )}

          <div className="mt-10 bg-slate-900 p-6 rounded-xl border border-white/10">
            <h2 className="text-lg font-semibold mb-4">Repository Files</h2>

            <div className="text-slate-300 text-sm">
              {files.length > 0 ? renderFiles(files) : "No files yet"}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 max-w-xl">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-slate-900 border border-white/10 rounded-xl p-4 text-slate-300"
              >
                ✓ {feature}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {analysis ? (
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-2xl font-bold mb-4">Project Analysis</h2>

              <p className="text-slate-400 text-sm leading-6 mb-6">
                {analysis.summary}
              </p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-slate-950 rounded-xl p-4 border border-white/10">
                  <p className="text-2xl font-bold">{analysis.fileCount}</p>
                  <p className="text-xs text-slate-500">Files</p>
                </div>

                <div className="bg-slate-950 rounded-xl p-4 border border-white/10">
                  <p className="text-2xl font-bold">{analysis.folderCount}</p>
                  <p className="text-xs text-slate-500">Folders</p>
                </div>

                <div className="bg-slate-950 rounded-xl p-4 border border-white/10">
                  <p className="text-2xl font-bold">
                    {analysis.languages.length}
                  </p>
                  <p className="text-xs text-slate-500">Languages</p>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-blue-400 mb-2">
                Detected Languages
              </h3>

              <div className="flex flex-wrap gap-2 mb-5">
                {analysis.languages.map((lang, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-300 text-xs border border-blue-500/20"
                  >
                    {lang}
                  </span>
                ))}
              </div>

              <h3 className="text-sm font-semibold text-purple-400 mb-2">
                Detected Tech Stack
              </h3>

              <div className="flex flex-wrap gap-2 mb-5">
                {analysis.techStack.length > 0 ? (
                  analysis.techStack.map((tech, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-xs border border-purple-500/20"
                    >
                      {tech}
                    </span>
                  ))
                ) : (
                  <p className="text-slate-500 text-sm">
                    No framework detected yet.
                  </p>
                )}
              </div>

              <h3 className="text-sm font-semibold text-green-400 mb-2">
                Important Files
              </h3>

              <ul className="space-y-2 text-sm text-slate-300">
                {analysis.importantFiles.length > 0 ? (
                  analysis.importantFiles.map((file, index) => (
                    <li key={index}>📌 {file}</li>
                  ))
                ) : (
                  <li className="text-slate-500">
                    No important files detected.
                  </li>
                )}
              </ul>
            </div>
          ) : (
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-2xl font-bold mb-4">Project Analysis</h2>
              <p className="text-slate-400 leading-6">
                Analyze a GitHub repository to see project summary, detected
                languages, tech stack, file count, folder count, and important
                files here.
              </p>
            </div>
          )}

          <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">File Preview</h2>

            {selectedFilePath ? (
              <>
                <p className="text-sm text-blue-300 mb-4">{selectedFilePath}</p>

                <div className="bg-slate-950 border border-white/10 rounded-xl p-4 mb-4">
                  <h3 className="text-sm font-semibold text-purple-400 mb-2">
                    File Explanation
                  </h3>
                  <p className="text-slate-300 text-sm leading-6">
                    {fileLoading ? "Loading explanation..." : fileExplanation}
                  </p>
                </div>

                <pre className="bg-slate-950 border border-white/10 rounded-xl p-4 text-xs text-slate-300 overflow-auto max-h-96 whitespace-pre-wrap">
                  {fileLoading ? "Loading file..." : fileContent}
                </pre>
              </>
            ) : (
              <p className="text-slate-400">
                Click any file from the repository explorer to preview its code
                and explanation here.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="px-10 pb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-3">Smart File Explorer</h3>
          <p className="text-slate-400">
            Navigate through folders and understand the purpose of each file.
          </p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-3">AI Code Assistant</h3>
          <p className="text-slate-400">
            Ask natural-language questions about architecture, logic, and APIs.
          </p>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-3">README Generator</h3>
          <p className="text-slate-400">
            Generate professional project documentation from the analyzed code.
          </p>
        </div>
      </section>
    </div>
  );
}