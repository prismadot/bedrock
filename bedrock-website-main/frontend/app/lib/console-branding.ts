/**
 * Console branding utility for Bedrock Data
 * Displays ASCII logo, company motto, and careers information in browser console
 */

export const displayBedrockConsole = () => {
  // ASCII logo for BEDROCK DATA
  const asciiLogo = [
    "██████╗ ███████╗██████╗ ██████╗  ██████╗  ██████╗██╗  ██╗",
    "██╔══██╗██╔════╝██╔══██╗██╔══██╗██╔═══██╗██╔════╝██║ ██╔╝",
    "██████╔╝█████╗  ██║  ██║██████╔╝██║   ██║██║     █████╔╝ ",
    "██╔══██╗██╔══╝  ██║  ██║██╔══██╗██║   ██║██║     ██╔═██╗ ",
    "██████╔╝███████╗██████╔╝██║  ██║╚██████╔╝╚██████╗██║  ██╗",
    "╚═════╝ ╚══════╝╚═════╝ ╚═╝  ╚═╝ ╚═════╝  ╚═════╝╚═╝  ╚═╝",
    "",
    "██████╗  █████╗ ████████╗ █████╗ ",
    "██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗",
    "██║  ██║███████║   ██║   ███████║",
    "██║  ██║██╔══██║   ██║   ██╔══██║",
    "██████╔╝██║  ██║   ██║   ██║  ██║",
    "╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝",
  ].join("\n");

  // Styling
  const logoStyles =
    "font-size: 14px; color: #8d5fff; font-family: monospace; font-weight: bold;";
  const companyStyles =
    "font-size: 16px; color: #1e293b; font-weight: bold; font-family: sans-serif;";
  const mottoStyles =
    "font-size: 14px; color: #475569; font-style: italic; font-family: sans-serif;";
  const infoStyles =
    "font-size: 13px; color: #64748b; font-family: sans-serif;";
  const linkStyles =
    "font-size: 13px; color: #0ea5e9; font-family: sans-serif; text-decoration: underline;";
  const separatorStyles = "color: #e2e8f0; font-size: 12px;";

  // Clear console and display branding
  console.clear();

  console.log(`%c${asciiLogo}`, logoStyles);
  console.log("%c", "font-size: 8px;"); // Small spacing
  console.log("%cBEDROCK DATA", companyStyles);
  console.log(
    '%c"Building tomorrow\'s data infrastructure today"',
    mottoStyles
  );
  console.log(
    "%c────────────────────────────────────────────────────────",
    separatorStyles
  );
  console.log("%c", "font-size: 4px;"); // Small spacing
  console.log(
    "%cLike what you see? We're always looking for talented people to join our team.",
    infoStyles
  );
  console.log("%c", "font-size: 4px;"); // Small spacing
  console.log("%c🚀 Check out our open positions:", infoStyles);
  console.log("%chttps://ats.rippling.com/bedrock-data/jobs", linkStyles);
  console.log("%c", "font-size: 4px;"); // Small spacing
  console.log("%c💡 Built with passion by the Bedrock team", infoStyles);
  console.log(
    `%c© ${new Date().getFullYear()} Bedrock Data • Securing the future of data`,
    infoStyles
  );
};
