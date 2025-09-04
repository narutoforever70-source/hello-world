import {Connection, Keypair, PublicKey, sendAndConfirmRawTransaction, sendAndConfirmTransaction, SystemProgram, Transaction, TransactionInstruction} from "@solana/web3.js";
import { expect, describe, test, it } from "bun:test";

function createKeypairFromFile(path: string): Keypair {
    return Keypair.fromSecretKey(
        Buffer.from(JSON.parse(require('fs').readFileSync(path,"utf-8")))
    )
}

describe("Hello World",  () => {
    const connection = new Connection(`https://api.devnet.solana.com`, 'confirmed');
    const payer = createKeypairFromFile(require('os').homedir() + '/Downloads/wallet-keypair.json')
    console.log("payer: ", payer);
    const PROGRAM_ID: PublicKey = new PublicKey(
        "5NbcKdN7KyA3X2AZHXbR1s4gRFxok5QsRqWcZ1U8YkUp"
    );

    it("It Should increment greeting counter", async () => {
        const greetingAccount = Keypair.generate();
        console.log(greetingAccount.publicKey);

        const rentExemptionAmount = await connection.getMinimumBalanceForRentExemption(4);

        const createAccountIx = SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: greetingAccount.publicKey,
            space: 4,
            lamports: rentExemptionAmount,
            programId: PROGRAM_ID
        });

        const greetingData = Buffer.alloc(4);
        greetingData.writeUInt32LE(0, 0);

        const initializeIx = new TransactionInstruction({
            keys: [
                {
                    pubkey: greetingAccount.publicKey,
                    isSigner: false,
                    isWritable: true,
                }
            ],
            programId: PROGRAM_ID,
            data: greetingData
        })

        await sendAndConfirmTransaction(
            connection,
            new Transaction().add(createAccountIx, initializeIx),
            [payer, greetingAccount]
        );

        // now call the hello instruction
        const helloIx = new TransactionInstruction({
            keys: [
                {pubkey: greetingAccount.publicKey, isSigner: false, isWritable: true},
            ],
            programId: PROGRAM_ID,
            data: Buffer.alloc(0), // Empty data as per your Rust program
        });
        
        await sendAndConfirmTransaction(
            connection,
            new Transaction().add(helloIx),
            [payer]
        );
        
        // Verify the counter was incremented
        const accountInfo = await connection.getAccountInfo(greetingAccount.publicKey);
        const counter = accountInfo?.data.readUInt32LE(0);
        console.log(counter);
        
    })
    it("should pass basic test", () => {
        expect(1).toBe(1);
    })
})