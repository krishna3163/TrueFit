import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Measurement } from "@/components/MeasurementDashboard";

interface ShareData {
  measurements: Measurement[];
  gender: string;
  timestamp?: string;
  fitPreferences?: {
    fit: "Slim" | "Regular" | "Relaxed";
    selectedSizes?: Record<string, string>;
  };
}

export async function exportToPDF(
  element: HTMLElement,
  filename: string = "measurements.pdf"
): Promise<void> {
  try {
    // Create canvas from HTML element
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: true
    });

    // Get dimensions
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    const pdf = new jsPDF("p", "mm", "a4");
    let position = 0;

    // Add image to PDF, creating new pages if needed
    const imgData = canvas.toDataURL("image/png");
    
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
  } catch (error) {
    console.error("Error exporting PDF:", error);
    throw error;
  }
}

export async function generateShareLink(data: ShareData): Promise<string> {
  try {
    const jsonString = JSON.stringify(data);
    const base64String = Buffer.from(jsonString).toString("base64");
    
    // Generate a shareable URL with encoded data
    const url = new URL(window.location.href);
    url.searchParams.set("shared", base64String);
    
    return url.toString();
  } catch (error) {
    console.error("Error generating share link:", error);
    throw error;
  }
}

export async function shareToClipboard(shareUrl: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(shareUrl);
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = shareUrl;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  }
}

export async function shareProfile(
  measurements: Measurement[],
  gender: string
): Promise<void> {
  const data: ShareData = {
    measurements,
    gender,
    timestamp: new Date().toISOString()
  };

  const shareUrl = await generateShareLink(data);

  // Show share options
  if (navigator.share) {
    try {
      await navigator.share({
        title: "My Perfect Fit Profile",
        text: "Check out my body measurements and get personalized clothing recommendations!",
        url: shareUrl
      });
    } catch (error) {
      console.log("Share cancelled or failed:", error);
      // Fallback to clipboard
      await shareToClipboard(shareUrl);
    }
  } else {
    // Fallback for browsers without share API
    await shareToClipboard(shareUrl);
    alert("Profile link copied to clipboard!");
  }
}

export function parseSharedData(base64String: string): ShareData {
  try {
    const jsonString = Buffer.from(base64String, "base64").toString("utf-8");
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error parsing shared data:", error);
    throw error;
  }
}
