import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Installing WSL — Launchpad Docs' };

export default function WSLPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Getting Started</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          Installing WSL on Windows
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          WSL (Windows Subsystem for Linux) lets you run a full Linux environment directly
          inside Windows — no virtual machine or dual-boot needed. Docker, Git, Node.js and
          all the tools in this project work best on Linux.
        </p>
      </div>

      <DocCallout type="info" title="macOS or Linux users">
        Skip this page entirely. WSL is only needed on Windows. If you're on macOS or Linux,
        proceed to the{' '}
        <a href="/docs/docker/install" className="text-brand-400 hover:underline">
          Docker installation guide
        </a>
        .
      </DocCallout>

      <h2>What is WSL?</h2>
      <p>
        WSL stands for <strong>Windows Subsystem for Linux</strong>. It's a compatibility
        layer built by Microsoft that allows Linux binaries to run natively on Windows. When
        you open a WSL terminal, you're running real Linux — Ubuntu, in this case — directly
        on your Windows machine.
      </p>
      <p>
        You need WSL because Docker Desktop on Windows runs containers inside a Linux VM,
        and WSL2 is the recommended backend for it. It's also much faster than WSL1.
      </p>

      <h2>Requirements</h2>
      <ul>
        <li>Windows 10 version 2004+ (Build 19041+) or Windows 11</li>
        <li>64-bit processor</li>
        <li>Virtualization enabled in BIOS (usually enabled by default on modern machines)</li>
      </ul>

      <h2>Step 1 — Enable WSL</h2>
      <p>
        Open <strong>PowerShell as Administrator</strong> (right-click the Start menu →
        "Windows PowerShell (Admin)") and run:
      </p>

      <DocCode lang="powershell">{`wsl --install`}</DocCode>

      <p>
        This single command does everything: enables the WSL feature, enables the Virtual
        Machine Platform feature, downloads the Linux kernel, sets WSL2 as default, and
        installs Ubuntu as the default Linux distribution.
      </p>

      <DocCallout type="warning" title="Restart required">
        After running <code>wsl --install</code>, you must restart your computer for the
        changes to take effect.
      </DocCallout>

      <h2>Step 2 — Set up Ubuntu</h2>
      <p>
        After restarting, Ubuntu will open automatically and ask you to create a Linux
        username and password. These are separate from your Windows credentials — choose
        anything you like.
      </p>
      <DocCallout type="tip" title="Remember your password">
        You'll need this password when running commands with <code>sudo</code>. It doesn't
        have to match your Windows password.
      </DocCallout>

      <h2>Step 3 — Update Ubuntu</h2>
      <p>
        Once inside the Ubuntu terminal, update the package list and upgrade any outdated
        packages:
      </p>
      <DocCode lang="bash">{`sudo apt update && sudo apt upgrade -y`}</DocCode>

      <h2>Step 4 — Install Node.js</h2>
      <p>
        We'll use <strong>nvm</strong> (Node Version Manager) to install Node.js inside WSL.
        This is better than installing Node directly because you can switch versions easily.
      </p>
      <DocCode lang="bash">{`# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Reload shell configuration
source ~/.bashrc

# Install the LTS version of Node.js
nvm install --lts

# Verify installation
node --version   # Should print v20.x.x or higher
npm --version`}</DocCode>

      <h2>Step 5 — Verify WSL version</h2>
      <p>Make sure you're running WSL2 (not WSL1):</p>
      <DocCode lang="powershell">{`# Run this in Windows PowerShell, not inside WSL
wsl --list --verbose`}</DocCode>
      <p>
        You should see output like:
      </p>
      <DocCode lang="bash">{`  NAME      STATE           VERSION
* Ubuntu    Running         2`}</DocCode>
      <p>
        The <code>VERSION</code> column should show <code>2</code>. If it shows <code>1</code>,
        upgrade with:
      </p>
      <DocCode lang="powershell">{`wsl --set-version Ubuntu 2`}</DocCode>

      <h2>Step 6 — Access your files</h2>
      <p>
        Your Windows files are accessible from WSL at <code>/mnt/c/</code> (for C: drive).
        However, for performance, <strong>keep your project files inside the WSL filesystem</strong>,
        not on the Windows side:
      </p>
      <DocCode lang="bash">{`# Good: project inside WSL home directory
~/projects/launchpad

# Avoid: project on Windows drive (slow)
/mnt/c/Users/yourname/projects/launchpad`}</DocCode>

      <DocCallout type="tip" title="Opening VS Code from WSL">
        Install the WSL extension in VS Code. Then from your WSL terminal, navigate to your
        project and run <code>code .</code> — VS Code will open with full WSL integration.
      </DocCallout>

      <h2>Step 7 — Install Git</h2>
      <DocCode lang="bash">{`sudo apt install git -y

# Configure your identity
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

# Verify
git --version`}</DocCode>

      <h2>Troubleshooting</h2>

      <h3>"Virtualization not enabled" error</h3>
      <p>
        Restart your computer and enter BIOS/UEFI settings (usually by pressing F2, F12, or
        Delete during startup). Look for "Virtualization Technology", "Intel VT-x", or
        "AMD-V" and enable it.
      </p>

      <h3>WSL install hangs</h3>
      <p>
        Try the manual installation steps from{' '}
        <a
          href="https://learn.microsoft.com/en-us/windows/wsl/install-manual"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-400 hover:underline"
        >
          Microsoft's docs
        </a>
        .
      </p>

      <h2>Next step</h2>
      <p>
        WSL is ready. Now install Docker Desktop, which will automatically use WSL2 as its
        backend.
      </p>
      <a
        href="/docs/docker/install"
        className="inline-flex items-center gap-2 mt-2 text-brand-400 hover:text-brand-300 transition-colors"
      >
        → Install Docker
      </a>
    </>
  );
}
