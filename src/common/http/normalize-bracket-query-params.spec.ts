import { normalizeBracketQueryParams } from './normalize-bracket-query-params';

describe('normalizeBracketQueryParams', () => {
  it('maps position[] to position and removes bracket key', () => {
    const query: Record<string, unknown> = {
      'position[]': 'FIXO',
      minRating: '6.5',
    };
    normalizeBracketQueryParams(query, [['position[]', 'position']]);
    expect(query).toEqual({
      position: 'FIXO',
      minRating: '6.5',
    });
  });

  it('merges repeated bracket values with existing position', () => {
    const query: Record<string, unknown> = {
      position: 'PIVO',
      'position[]': ['GOLEIRO', 'FIXO'],
    };
    normalizeBracketQueryParams(query, [['position[]', 'position']]);
    expect(query.position).toEqual(['PIVO', 'GOLEIRO', 'FIXO']);
    expect(query['position[]']).toBeUndefined();
  });
});
