const colors = ["#fd99b2", "#9484fb", "#60d7bd", "#ff995c", "#cb8af2"];
export default function ShopArt({ index }: { index: number }) {
  const accent = colors[index];
  return (
    <div className="shop" style={{ background: accent + "22" }}>
      <svg aria-hidden="true" viewBox="0 0 330 148" fill="none">
        <ellipse
          cx="166"
          cy="134"
          rx="121"
          ry="6"
          fill={accent}
          opacity=".32"
        />
        <circle cx="167" cy="86" r="78" fill={accent} opacity=".24" />
        <circle cx="243" cy="45" r="23" fill="#ffda80" />
        <g
          stroke="#35264c"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path fill="#fffffc" d="M84 49h159v84H84z" />
          <path fill="#d6f3ff" d="M98 68h82v48H98zM194 68h36v65h-36z" />
          <path
            d="M104 84l10-10m-10 19 18-18m77 10 9-9m-8 16 16-16"
            stroke="white"
            strokeWidth="4"
          />
          <path d="M201 106v7" />
          <rect x="82" y="23" width="163" height="14" rx="6" fill={accent} />
          {Array.from({ length: 9 }, (_, n) => (
            <path
              key={n}
              fill={n % 2 ? "#fffaf1" : accent}
              d={
                "M" +
                (87 + 17 * n) +
                " 33h17L" +
                (94 + 20 * n) +
                " 51q-10 16-20 0Z"
              }
            />
          ))}
          <path d="M81 133h191M49 133h23" />
          <path fill="#fff3d9" d="M95 116h88v5H95z" />
          {
            [
              <g key="spa">
                <path
                  d="M121 115v-19q0-6 7-6v-9h8v9q7 0 7 6v19Z"
                  fill={accent}
                />
                <path d="M132 81v-5h-12m12 24v5m-3-3h6" />
                <rect
                  x="149"
                  y="95"
                  width="22"
                  height="20"
                  rx="5"
                  fill="#fff"
                />
                <path d="M149 101h22" />
              </g>,
              <g key="hair">
                <path fill="#ffca92" d="M122 114v-11h37v11Z" />
                <path fill={accent} d="M121 102q-5-21 8-21h23q9 0 7 21Z" />
                <path strokeWidth="6" d="M119 98h10m23 0h10" />
                <path stroke="#fff" d="M133 86v10m8-10v10m8-10v10" />
              </g>,
              <g key="vet">
                <path
                  fill="#443059"
                  d="M121 96V76l12 9q7-2 16 0l11-9v22q3 17-20 17t-19-19Z"
                />
                <path stroke="#fff" d="M129 96l5 1m13 0 5-1m-13 7h3" />
                <path d="M105 99h11m-5-6v11" stroke={accent} strokeWidth="5" />
              </g>,
              <g key="food">
                <path fill="#fff4d7" d="M118 111q1-23 23-23t22 23Z" />
                <path d="M140 87v-5m-3 0h6m-29 29h53" />
                <path d="M127 103q1-5 7-7" stroke="#ed9343" strokeWidth="3" />
              </g>,
              <g key="nails">
                {[0, 1, 2].map((n) => (
                  <g key={n} transform={"translate(" + (114 + n * 20) + " 0)"}>
                    <rect
                      x="4"
                      y="80"
                      width="8"
                      height="18"
                      rx="2"
                      fill="#453062"
                    />
                    <rect
                      y="96"
                      width="16"
                      height="19"
                      rx="4"
                      fill={colors[n + 1]}
                    />
                    <path d="M4 100v7" stroke="#fff" />
                  </g>
                ))}
              </g>,
            ][index]
          }
          <path
            d="M64 115V84m0 23q-17-1-17-18 17 2 17 18Zm1-10q14 0 14-20-16 3-14 20Z"
            fill="#48c999"
          />
          <path fill="#ffad8a" d="M51 111h26l-4 22H55Z" />
          <path fill="#fff" d="M251 133l10-34h24l-8 34Zm34-34 8 34h-8" />
          <path d="M263 109h14m-16 7h12" stroke={accent} strokeWidth="4" />
        </g>
      </svg>
    </div>
  );
}
