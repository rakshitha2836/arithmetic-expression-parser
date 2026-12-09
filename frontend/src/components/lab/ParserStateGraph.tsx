// src/components/lab/ParserStateGraph.tsx
import React from 'react';
import { ParserStateId, ParserStep } from '../../parser/types';

interface ParserStateGraphProps {
  currentState: ParserStateId;
  currentStep: ParserStep | null;
}

export const ParserStateGraph: React.FC<ParserStateGraphProps> = ({
  currentState,
  currentStep,
}) => {
  const isQ0 = currentState === 'q0';
  const isQE = currentState === 'qE';
  const isQT = currentState === 'qT';
  const isQF = currentState === 'qF';
  const isQA = currentState === 'qA';
  const isErr = currentState === 'q_err';

  const from = currentStep?.fromState;
  const to = currentStep?.toState;

  const edgeInit = from === 'q0' && to === 'qE';
  const edgeEtoT = (from === 'qE' && to === 'qT') || (from === 'qT' && to === 'qE');
  const edgeTtoF = (from === 'qT' && to === 'qF') || (from === 'qF' && to === 'qT');
  const edgeFtoE = (from === 'qF' && to === 'qE') || (from === 'qE' && to === 'qF');
  const edgeSelfE = from === 'qE' && to === 'qE';
  const edgeSelfT = from === 'qT' && to === 'qT';
  const edgeSelfF = from === 'qF' && to === 'qF';
  const edgeAccept = to === 'qA';
  const edgeReject = to === 'q_err';

  return (
    <div className="pda-visual-wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <span className="overline muted">LL(1) PARSER STATE GRAPH</span>
        <span className="op-badge op-init">STATE: {currentState}</span>
      </div>

      <svg
        viewBox="0 0 600 250"
        className="pda-svg"
        role="img"
        aria-label="Parser State Machine Graph"
      >
        <defs>
          <marker
            id="cfg-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--muted)" />
          </marker>
          <marker
            id="cfg-arrow-red"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--pin-red)" />
          </marker>
          <marker
            id="cfg-arrow-green"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--accent-green)" />
          </marker>
        </defs>

        <path d="M 10 100 L 34 100" className="pda-edge" markerEnd="url(#cfg-arrow)" />
        <text x="20" y="90" className="pda-edge-text">
          Start
        </text>

        <path
          d="M 82 100 L 146 100"
          className={`pda-edge ${edgeInit ? 'active' : ''}`}
          markerEnd={edgeInit ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="114"
          y="88"
          className="pda-edge-text"
          style={{
            fill: edgeInit ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeInit ? 700 : 500,
          }}
        >
          push E
        </text>

        <path
          d="M 164 76 C 142 20, 206 20, 184 76"
          className={`pda-edge ${edgeSelfE ? 'active' : ''}`}
          markerEnd={edgeSelfE ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="174"
          y="22"
          className="pda-edge-text"
          style={{
            fill: edgeSelfE ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeSelfE ? 700 : 500,
          }}
        >
          + T E&apos; | - T E&apos; | ε
        </text>

        <path
          d="M 200 100 L 274 100"
          className={`pda-edge ${edgeEtoT ? 'active' : ''}`}
          markerEnd={edgeEtoT ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="237"
          y="88"
          className="pda-edge-text"
          style={{
            fill: edgeEtoT ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeEtoT ? 700 : 500,
          }}
        >
          E → T E&apos;
        </text>

        <path
          d="M 292 76 C 270 20, 334 20, 312 76"
          className={`pda-edge ${edgeSelfT ? 'active' : ''}`}
          markerEnd={edgeSelfT ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="302"
          y="22"
          className="pda-edge-text"
          style={{
            fill: edgeSelfT ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeSelfT ? 700 : 500,
          }}
        >
          * F T&apos; | / F T&apos; | ε
        </text>

        <path
          d="M 328 100 L 402 100"
          className={`pda-edge ${edgeTtoF ? 'active' : ''}`}
          markerEnd={edgeTtoF ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="365"
          y="88"
          className="pda-edge-text"
          style={{
            fill: edgeTtoF ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeTtoF ? 700 : 500,
          }}
        >
          T → F T&apos;
        </text>

        <path
          d="M 420 76 C 398 20, 462 20, 440 76"
          className={`pda-edge ${edgeSelfF ? 'active' : ''}`}
          markerEnd={edgeSelfF ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="430"
          y="22"
          className="pda-edge-text"
          style={{
            fill: edgeSelfF ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeSelfF ? 700 : 500,
          }}
        >
          ID | NUM | ( E )
        </text>

        <path
          d="M 424 126 C 365 170, 238 170, 182 126"
          className={`pda-edge ${edgeFtoE ? 'active' : ''}`}
          strokeDasharray="4 3"
          markerEnd={edgeFtoE ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="303"
          y="168"
          className="pda-edge-text"
          style={{
            fill: edgeFtoE ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeFtoE ? 700 : 500,
          }}
        >
          Nested ( E ) scope reset
        </text>

        <path
          d="M 456 100 L 516 100"
          className={`pda-edge ${edgeAccept ? 'active' : ''}`}
          style={{ stroke: edgeAccept ? 'var(--accent-green)' : undefined }}
          markerEnd={edgeAccept ? 'url(#cfg-arrow-green)' : 'url(#cfg-arrow)'}
        />
        <text
          x="486"
          y="88"
          className="pda-edge-text"
          style={{
            fill: edgeAccept ? 'var(--accent-green)' : 'var(--muted)',
            fontWeight: edgeAccept ? 700 : 500,
          }}
        >
          $, Z0
        </text>

        <path
          d="M 302 126 L 302 184"
          className={`pda-edge ${edgeReject ? 'active' : ''}`}
          markerEnd={edgeReject ? 'url(#cfg-arrow-red)' : 'url(#cfg-arrow)'}
        />
        <text
          x="392"
          y="196"
          className="pda-edge-text"
          style={{
            fill: edgeReject ? 'var(--pin-red)' : 'var(--muted)',
            fontWeight: edgeReject ? 700 : 500,
          }}
        >
          Missing operand / ( ) / invalid char
        </text>

        {/* Nodes */}
        <g className={`pda-node ${isQ0 ? 'active' : ''}`}>
          <circle cx="60" cy="100" r="22" />
          <text x="60" y="100" style={{ fill: isQ0 ? '#FFFFFF' : 'var(--ink)' }}>
            q0
          </text>
          <text x="60" y="136" className="pda-edge-text">
            Init
          </text>
        </g>

        <g className={`pda-node ${isQE ? 'active' : ''}`}>
          {isQE && (
            <circle cx="174" cy="100" r="32" fill="none" stroke="var(--pin-red)" strokeWidth="2" opacity="0.45">
              <animate attributeName="r" values="26;34;26" dur="1.7s" repeatCount="indefinite" />
            </circle>
          )}
          <circle cx="174" cy="100" r="25" />
          <text x="174" y="100" style={{ fill: isQE ? '#FFFFFF' : 'var(--ink)' }}>
            qE
          </text>
          <text x="174" y="138" className="pda-edge-text">
            Expr (+,-)
          </text>
        </g>

        <g className={`pda-node ${isQT ? 'active' : ''}`}>
          {isQT && (
            <circle cx="302" cy="100" r="32" fill="none" stroke="var(--pin-red)" strokeWidth="2" opacity="0.45">
              <animate attributeName="r" values="26;34;26" dur="1.7s" repeatCount="indefinite" />
            </circle>
          )}
          <circle cx="302" cy="100" r="25" />
          <text x="302" y="100" style={{ fill: isQT ? '#FFFFFF' : 'var(--ink)' }}>
            qT
          </text>
          <text x="302" y="138" className="pda-edge-text">
            Term (*,/)
          </text>
        </g>

        <g className={`pda-node ${isQF ? 'active' : ''}`}>
          {isQF && (
            <circle cx="430" cy="100" r="32" fill="none" stroke="var(--pin-red)" strokeWidth="2" opacity="0.45">
              <animate attributeName="r" values="26;34;26" dur="1.7s" repeatCount="indefinite" />
            </circle>
          )}
          <circle cx="430" cy="100" r="25" />
          <text x="430" y="100" style={{ fill: isQF ? '#FFFFFF' : 'var(--ink)' }}>
            qF
          </text>
          <text x="430" y="138" className="pda-edge-text">
            Factor
          </text>
        </g>

        <g className={`pda-node accept ${isQA ? 'active' : ''}`}>
          <circle cx="546" cy="100" r="26" />
          <circle cx="546" cy="100" r="20" fill="none" stroke={isQA ? '#FFFFFF' : 'var(--accent-green)'} strokeWidth="2" />
          <text x="546" y="100" style={{ fill: isQA ? '#FFFFFF' : 'var(--ink)' }}>
            qA
          </text>
          <text
            x="546"
            y="138"
            className="pda-edge-text"
            style={{ fill: isQA ? 'var(--accent-green)' : 'var(--muted)' }}
          >
            Accept
          </text>
        </g>

        <g className={`pda-node reject ${isErr ? 'active' : ''}`}>
          <circle cx="302" cy="214" r="24" strokeDasharray={isErr ? 'none' : '4,3'} />
          <text x="302" y="214" style={{ fill: isErr ? '#FFFFFF' : 'var(--ink)', fontSize: '11px' }}>
            q_err
          </text>
          <text
            x="302"
            y="246"
            className="pda-edge-text"
            style={{ fill: isErr ? 'var(--pin-red)' : 'var(--muted)' }}
          >
            Reject
          </text>
        </g>
      </svg>
    </div>
  );
};
