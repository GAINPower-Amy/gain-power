import React from "react";

export default function YMJobsWidget() {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { margin: 0; padding: 0; font-family: sans-serif; }
      </style>
    </head>
    <body>
      <script>JTWidget = {code: 'qjSMhySpRybvkITW1xnkvV0Ke85lTFEc'};</script>
      <script src='//careercenter.gainpower.org/distrib/jobs/widget.js' type='text/javascript'></script>
      <div id="JTWidget"></div>
    </body>
    </html>
  `;

  return (
    <div className="mt-10 border-t border-black/10 pt-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-4">From the GAIN Career Center</p>
      <iframe
        srcDoc={html}
        style={{ width: "100%", minHeight: "600px", border: "none" }}
        title="GAIN Career Center Jobs"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation"
      />
    </div>
  );
}