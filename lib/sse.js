// Minimal Server-Sent Events parser for a fetch() response body.
export async function* readEvents(stream) {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of stream) {
    buffer = (buffer + decoder.decode(chunk, { stream: true })).replace(/\r\n/g, '\n');
    let end;
    while ((end = buffer.indexOf('\n\n')) >= 0) {
      const event = { type: 'message', id: null, data: [] };
      for (const line of buffer.slice(0, end).split('\n')) {
        const [, field, value] = line.match(/^([^:]+):? ?(.*)$/) || [];
        if (field === 'event') event.type = value;
        if (field === 'id') event.id = value;
        if (field === 'data') event.data.push(value);
      }
      buffer = buffer.slice(end + 2);
      if (event.data.length) yield { ...event, data: event.data.join('\n') };
    }
  }
}
