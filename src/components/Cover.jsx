import { responsivePhoto } from '../lib/imageUtils'
import { isVideo, projectCover } from '../lib/portfolio'
const designs = {
  'Api Banaspati': {
    palette: ['#0c2059', '#030e2f', '#113fba', '#2c65f7', '#74baff', '#bceaff', '#ffffff'],
    lines: [
      '           11',
      '          131',
      '         1331   1',
      '         13331 131',
      '     1  1334311331',
      '    131 1334431331',
      '    13313334433331',
      '    13333344444331 1',
      '  1 1333344544433131',
      ' 1311333444555443331',
      ' 1333334455555544331',
      ' 1233344511551154331',
      ' 1233445511551154431',
      '  12344555555555431',
      '   123445566655431',
      '    1223445554431',
      '     11223343311',
      '       1111111',
    ],
  },
  TaruPramana: {
    palette: ['#194539', '#061f1c', '#408554', '#80b756', '#e5ef8e', '#b9fce4', '#378488', '#21495a'],
    lines: [
      '            1111111',
      '           14444331',
      '          144333321',
      '          143332221',
      '  11111  143322221',
      ' 1443331 13322211',
      ' 14333331132111',
      ' 13322221321',
      '  122222131   111111',
      '   11111231  1444331',
      '       131  14333221',
      '      1123113322221',
      '     1551232222111',
      '   115555211111',
      '  15556666661',
      ' 15665555556611',
      ' 16556666665561',
      ' 16666666666661',
      '  176666666671',
      '   1777777771',
      '    11111111',
    ],
  },
  SkensaMotoHub: {
    palette: ['#9bcafa', '#101b41', '#253461', '#7587ae', '#eef7ff', '#4edaff', '#235cff', '#14368c'],
    lines: [
      '                1111',
      '                1331',
      '                 12111',
      '            1111116141',
      ' 1111111   16666616111',
      ' 1444331111667777111',
      '  167772221777711 16111',
      '   11111113111121 166661',
      '  12221113331221111211111',
      ' 123332112221111 12312321',
      ' 12111211111221 1211221121',
      ' 1214113333331  1211411121',
      ' 121112111111   1211111121',
      '  122221         12222221',
      '   1111           111111',
    ],
  },
  'Kas-App': {
    palette: ['#3433bc', '#161246', '#353184', '#8c8aff', '#f2f4ff', '#ffdc51', '#76c9ff', '#3c72e5'],
    lines: [
      '       111111',
      '      15555561',
      '     1545555661',
      '     1545555661',
      '     1555555661',
      '      15666671',
      '       111111',
      '  111111111111111',
      ' 14444444444444331',
      ' 14333333333333331',
      ' 133333333331111111',
      ' 133333333314444431',
      ' 133333333314553331',
      ' 133333333312333331',
      ' 133333333331111111',
      ' 13333333333333321',
      '  122222222222221',
      '   1111111111111',
    ],
  },
}
export default function Cover({ item }) {
  const cover = projectCover(item)
  if (cover)
    return isVideo(cover) ? (
      <video muted playsInline preload="metadata" src={cover} />
    ) : (
      <img {...responsivePhoto(cover, '(max-width:700px) 92vw, 56vw')} loading="lazy" alt={item.title} />
    )
  const design = designs[item.title]
  if (!design)
    return (
      <div className="pattern" aria-hidden="true">
        {Array.from({ length: 16 }, (_, n) => (
          <i key={n} style={{ '--n': n }} />
        ))}
      </div>
    )
  const { lines, palette } = design
  const width = Math.max(...lines.map((line) => line.length))
  return (
    <div className="pixel-cover" aria-hidden="true" style={{ background: palette[0] }}>
      <svg viewBox={'0 0 ' + width + ' ' + lines.length} shapeRendering="crispEdges">
        {palette.slice(1).map((color, i) => (
          <path
            key={color}
            fill={color}
            d={lines
              .flatMap((line, y) =>
                Array.from(line, (ch, x) =>
                  Number(ch) === i + 1 ? 'M' + x + ' ' + y + 'h1v1h-1z' : '',
                ),
              )
              .join('')}
          />
        ))}
      </svg>
    </div>
  )
}
