// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title AnchorRegistry
/// @notice Timestamps Merkle roots. Anyone can check a proof; only the owner can add roots.
///         A stolen owner key can add new roots but can never change or remove existing ones.
contract AnchorRegistry {
    struct Anchor {
        uint64 timestamp;
        uint64 blockNumber;
    }

    address public owner;
    mapping(bytes32 root => Anchor) public anchors;

    event Anchored(bytes32 indexed root, uint256 timestamp);
    event OwnershipTransferred(address indexed from, address indexed to);

    error NotOwner();
    error AlreadyAnchored(bytes32 root);
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function anchor(bytes32 root) external onlyOwner {
        if (anchors[root].timestamp != 0) revert AlreadyAnchored(root);
        anchors[root] = Anchor(uint64(block.timestamp), uint64(block.number));
        emit Anchored(root, block.timestamp);
    }

    function transferOwnership(address to) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, to);
        owner = to;
    }

    /// @notice Returns when `hash` was anchored, or 0 if this proof does not lead to a known root.
    /// @dev Leaves and nodes use different prefixes so a node can't be passed off as a leaf.
    function verify(bytes32 hash, bytes32[] calldata path) external view returns (uint64 timestamp) {
        bytes32 node = keccak256(abi.encodePacked(bytes1(0x00), hash));
        for (uint256 i = 0; i < path.length; i++) {
            bytes32 other = path[i];
            node = node < other
                ? keccak256(abi.encodePacked(bytes1(0x01), node, other))
                : keccak256(abi.encodePacked(bytes1(0x01), other, node));
        }
        return anchors[node].timestamp;
    }
}
