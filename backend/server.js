const express = require("express");
const cors = require("cors");
const simpleGit = require("simple-git");
const fs = require("fs-extra");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

const git = simpleGit();
const REPO_DIR = path.join(__dirname, "repos");

let currentRepoPath = "";

// Root test route
app.get("/", (req, res) => {
  res.send("AI Codebase Explainer Backend is running");
});

// ==========================
// ANALYZE REPO
// ==========================
app.post("/analyze", async (req, res) => {
  try {
    const { repoUrl } = req.body;

    if (!repoUrl) {
      return res.status(400).json({ error: "Repository URL is required" });
    }

    if (!repoUrl.startsWith("https://github.com/")) {
      return res
        .status(400)
        .json({ error: "Please enter a valid public GitHub repository URL" });
    }

    const repoName = repoUrl.split("/").pop().replace(".git", "");
    const repoPath = path.join(REPO_DIR, repoName);

    // Clean old repo
    await fs.remove(repoPath);

    // Clone repo
    await git.clone(repoUrl, repoPath);

    currentRepoPath = repoPath;

    // Get file tree
    const files = await getFiles(repoPath, repoPath);
    const flatFiles = flattenFiles(files);

    // Limit large repos
    if (flatFiles.length > 500) {
      return res.status(400).json({
        error: "Repository too large. Try smaller repo.",
      });
    }

    // Analyze repo
    const analysis = await analyzeRepo(repoPath, flatFiles);

    res.json({
      message: "Repository analyzed successfully",
      files,
      analysis,
    });
  } catch (error) {
    console.error("Analyze error:", error);
    res.status(500).json({
      error: "Failed to analyze repository. Try a smaller public repo.",
    });
  }
});

// ==========================
// FILE CONTENT
// ==========================
app.post("/file-content", async (req, res) => {
  try {
    const { filePath } = req.body;

    if (!currentRepoPath) {
      return res.status(400).json({ error: "No repo analyzed yet" });
    }

    const fullPath = path.join(currentRepoPath, filePath);

    const stat = await fs.stat(fullPath);

    if (!stat.isFile()) {
      return res.status(400).json({ error: "Not a file" });
    }

    if (stat.size > 200000) {
      return res.status(400).json({ error: "File too large" });
    }

    const content = await fs.readFile(fullPath, "utf8");

    res.json({
      content,
      explanation: explainFile(filePath, content),
    });
  } catch (error) {
    console.error("File error:", error);
    res.status(500).json({ error: "Failed to read file" });
  }
});

// ==========================
// GET FILE TREE
// ==========================
async function getFiles(dir, rootDir) {
  const ignored = ["node_modules", ".git", "dist", "build", ".next"];
  const results = [];

  const list = await fs.readdir(dir);

  for (const file of list) {
    if (ignored.includes(file)) continue;

    const filePath = path.join(dir, file);
    const stat = await fs.stat(filePath);
    const relativePath = path.relative(rootDir, filePath);

    if (stat.isDirectory()) {
      results.push({
        name: file,
        path: relativePath,
        type: "folder",
        children: await getFiles(filePath, rootDir),
      });
    } else {
      results.push({
        name: file,
        path: relativePath,
        type: "file",
      });
    }
  }

  return results;
}

// ==========================
// FLATTEN FILES
// ==========================
function flattenFiles(files) {
  let result = [];

  for (const file of files) {
    result.push(file);
    if (file.children) {
      result = result.concat(flattenFiles(file.children));
    }
  }

  return result;
}

// ==========================
// ANALYSIS LOGIC
// ==========================
async function analyzeRepo(repoPath, flatFiles) {
  const fileCount = flatFiles.filter((f) => f.type === "file").length;
  const folderCount = flatFiles.filter((f) => f.type === "folder").length;

  const extensions = flatFiles
    .filter((f) => f.type === "file")
    .map((f) => path.extname(f.name));

  const languages = detectLanguages(extensions);
  const techStack = await detectTechStack(repoPath, flatFiles);
  const importantFiles = detectImportantFiles(flatFiles);

  return {
    fileCount,
    folderCount,
    languages,
    techStack,
    importantFiles,
    summary: `Project has ${fileCount} files and ${folderCount} folders. Uses ${languages.join(
      ", "
    )}. Tech stack includes ${techStack.join(", ")}.`,
  };
}

// ==========================
// LANGUAGE DETECTION
// ==========================
function detectLanguages(exts) {
  const map = {
    ".js": "JavaScript",
    ".jsx": "React",
    ".ts": "TypeScript",
    ".py": "Python",
    ".java": "Java",
    ".xml": "XML",
  };

  return [...new Set(exts.map((e) => map[e]).filter(Boolean))];
}

// ==========================
// TECH STACK DETECTION
// ==========================
async function detectTechStack(repoPath, flatFiles) {
  const stack = new Set();

  const pkg = flatFiles.find((f) => f.name === "package.json");

  if (pkg) {
    try {
      const data = await fs.readJson(path.join(repoPath, pkg.path));
      const deps = { ...data.dependencies, ...data.devDependencies };

      if (deps.react) stack.add("React");
      if (deps.vite) stack.add("Vite");
      if (deps.next) stack.add("Next.js");
      if (deps.express) stack.add("Express");
    } catch {}
  }

  if (flatFiles.some((f) => f.name === "pom.xml")) stack.add("Maven");
  if (flatFiles.some((f) => f.name === "build.gradle")) stack.add("Gradle");

  return [...stack];
}

// ==========================
// IMPORTANT FILES
// ==========================
function detectImportantFiles(files) {
  const names = ["package.json", "README.md", "server.js", "App.jsx"];

  return files
    .filter((f) => names.includes(f.name))
    .map((f) => f.path);
}

// ==========================
// FILE EXPLANATION
// ==========================
function explainFile(filePath, content) {
  if (filePath.includes("App.jsx"))
    return "Main React UI component";
  if (filePath.includes("server.js"))
    return "Backend server file";
  if (filePath.includes("package.json"))
    return "Project dependencies and scripts";

  return "General source file of the project";
}

// ==========================
const PORT = 5001;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});